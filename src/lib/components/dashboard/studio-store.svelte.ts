import {
	cloneConfig,
	createDefaultConfig,
	isAllowedPetFile,
	resetPetToDefault,
	resolvePetState,
	type ChatSentiment,
	type HypeState,
	type StudioConfig,
	validateLevelThresholds,
	validateLevelVibes
} from './studio-config';
import {
	createPetReaction,
	nextReactionId,
	reactionLabelIsUnique,
	type PetReaction,
	type PetReactionDraft
} from './pet-reactions';

/** Shared studio config — mutates drive the whole dashboard UI. */
export const studio = $state({
	config: createDefaultConfig(),
	sessionScore: 0,
	sessionVibe: null as ChatSentiment | null,
	liveHypeState: null as HypeState | null,
	/** True while an active Kick session is running. */
	hasLiveSession: false,
	/** Local scrub holds the dashboard pet; poll must not stomp until Follow live. */
	previewScrub: false,
	saveMessage: '' as string,
	levelErrors: [] as string[],
	configEpoch: 0
});

export function currentHypeState(): HypeState {
	if (studio.liveHypeState && !studio.previewScrub) return studio.liveHypeState;
	return resolvePetState(studio.sessionScore, studio.sessionVibe, studio.config.levels);
}

/** Apply overlay poll / DB-driven hype into the reactive studio store. */
export function applyLiveHypeFromPoll(state: HypeState, score: number): void {
	if (studio.previewScrub) return;
	studio.sessionScore = Math.max(0, score);
	studio.liveHypeState = state;
	studio.sessionVibe = null;
}

export function setHasLiveSession(live: boolean): void {
	studio.hasLiveSession = live;
}

/** Hold local preview so dashboard scrubbing is not overwritten by the poll. */
export function beginPreviewScrub(): void {
	studio.previewScrub = true;
	studio.liveHypeState = null;
	studio.sessionVibe = null;
}

/** Resume following polled live hype on the dashboard. */
export function endPreviewScrub(): void {
	studio.previewScrub = false;
}

/** Apply threshold changes from the overlay poll so dashboard pet matches OBS. */
export function applyDecayThresholds(thresholds: { t1: number; t2: number; t3: number }): void {
	const next = cloneConfig(studio.config);
	next.levels.active.minScore = thresholds.t1;
	next.levels.hyped.minScore = thresholds.t2;
	next.levels.feral.minScore = thresholds.t3;
	studio.config = next;
}

export function setSessionScore(score: number): void {
	if (studio.hasLiveSession && !studio.previewScrub) return;
	studio.liveHypeState = null;
	studio.sessionScore = Math.max(0, score);
	if (!studio.hasLiveSession) publishCurrentOverlay();
}

export function setSessionVibe(vibe: ChatSentiment | null): void {
	if (studio.hasLiveSession && !studio.previewScrub) return;
	studio.liveHypeState = null;
	studio.sessionVibe = vibe;
	if (!studio.hasLiveSession) publishCurrentOverlay();
}

let overlayOwnerId: string | null = null;

/** Register the OBS overlay user id. Does not broadcast — only intentional scrubbing does. */
export function setOverlayOwnerId(userId: string): void {
	overlayOwnerId = userId;
}

function publishCurrentOverlay(): void {
	if (!overlayOwnerId || typeof window === 'undefined') return;
	const preview = !studio.hasLiveSession;
	void import('$lib/overlay/broadcast').then(({ publishOverlayHype }) => {
		if (!overlayOwnerId) return;
		publishOverlayHype(overlayOwnerId, currentHypeState(), studio.sessionScore, preview);
	});
}

export function patchConfig(patch: Partial<StudioConfig>): void {
	studio.config = { ...studio.config, ...patch };
}

export function updateLevelMinScore(state: HypeState, minScore: number): void {
	const next = cloneConfig(studio.config);
	next.levels[state].minScore = state === 'idle' ? 0 : minScore;
	const thresholdCheck = validateLevelThresholds(next.levels);
	const vibeCheck = validateLevelVibes(next.levels);
	studio.levelErrors = [...thresholdCheck.errors, ...vibeCheck.errors];
	if (!thresholdCheck.ok || !vibeCheck.ok) return;
	studio.config = next;
}

export function toggleLevelVibe(state: HypeState, vibe: ChatSentiment): void {
	const next = cloneConfig(studio.config);
	const current = next.levels[state].vibes;
	const hasVibe = current.includes(vibe);

	if (hasVibe) {
		next.levels[state].vibes = current.filter((v) => v !== vibe);
	} else {
		for (const other of Object.keys(next.levels) as HypeState[]) {
			if (other !== state && next.levels[other].vibes.includes(vibe)) {
				studio.levelErrors = [`"${vibe}" is assigned to both ${other} and ${state}`];
				return;
			}
		}
		next.levels[state].vibes = [...current, vibe];
	}

	const thresholdCheck = validateLevelThresholds(next.levels);
	const vibeCheck = validateLevelVibes(next.levels);
	studio.levelErrors = [...thresholdCheck.errors, ...vibeCheck.errors];
	if (!thresholdCheck.ok || !vibeCheck.ok) return;
	studio.config = next;
}

export function updateLevelMeta(
	state: HypeState,
	meta: Partial<Pick<(typeof studio.config.levels)[HypeState], 'label' | 'hint'>>
): void {
	const next = cloneConfig(studio.config);
	next.levels[state] = { ...next.levels[state], ...meta };
	studio.config = next;
}

export async function uploadPet(state: HypeState, file: File): Promise<string | null> {
	if (!isAllowedPetFile(file)) {
		return 'Use an image under 2MB';
	}

	const formData = new FormData();
	formData.append('state', state);
	formData.append('file', file);

	try {
		const response = await fetch('/api/studio/pets/upload', { method: 'POST', body: formData });
		if (!response.ok) {
			const body = (await response.json().catch(() => null)) as { message?: string } | null;
			return body?.message ?? 'Upload failed';
		}
		const data = (await response.json()) as {
			pet: (typeof studio.config.levels)[HypeState]['pet'];
		};
		const next = cloneConfig(studio.config);
		next.levels[state].pet = data.pet;
		studio.config = next;
		return null;
	} catch {
		return 'Upload failed';
	}
}

export async function clearPetUpload(state: HypeState): Promise<void> {
	try {
		const response = await fetch(`/api/studio/pets/${state}`, { method: 'DELETE' });
		if (!response.ok) return;
		const data = (await response.json()) as {
			pet: (typeof studio.config.levels)[HypeState]['pet'];
		};
		const next = cloneConfig(studio.config);
		next.levels[state].pet = data.pet;
		studio.config = next;
	} catch {
		const next = cloneConfig(studio.config);
		next.levels[state].pet = resetPetToDefault(next.levels[state].pet);
		studio.config = next;
	}
}

export function addPetReaction(draft: PetReactionDraft): string | null {
	const id = nextReactionId(studio.config.reactions);
	if (!reactionLabelIsUnique(studio.config.reactions, draft.label)) {
		studio.levelErrors = [`A reaction named "${draft.label.trim()}" already exists`];
		return null;
	}
	const next = cloneConfig(studio.config);
	next.reactions = [...next.reactions, createPetReaction(draft, id)];
	studio.config = next;
	studio.levelErrors = [];
	return id;
}

export function removePetReaction(id: string): void {
	const next = cloneConfig(studio.config);
	next.reactions = next.reactions.filter((reaction) => reaction.id !== id);
	studio.config = next;
}

export function updatePetReaction(
	id: string,
	patch: Partial<Pick<PetReaction, 'label' | 'trigger'>>
): void {
	const next = cloneConfig(studio.config);
	const reaction = next.reactions.find((item) => item.id === id);
	if (!reaction) return;
	if (patch.label !== undefined) {
		const trimmed = patch.label.trim();
		if (!reactionLabelIsUnique(next.reactions, trimmed, id)) {
			studio.levelErrors = [`A reaction named "${trimmed}" already exists`];
			return;
		}
		reaction.label = trimmed || reaction.label;
	}
	if (patch.trigger !== undefined) reaction.trigger = patch.trigger;
	studio.config = next;
	studio.levelErrors = [];
}

export function hydrateStudioConfig(config: StudioConfig): void {
	studio.config = cloneConfig(config);
	studio.levelErrors = [];
	studio.configEpoch += 1;
}

export function resetConfig(): void {
	studio.config = createDefaultConfig();
	studio.sessionScore = 0;
	studio.sessionVibe = null;
	studio.liveHypeState = null;
	studio.hasLiveSession = false;
	studio.previewScrub = false;
	studio.levelErrors = [];
	studio.configEpoch += 1;
	studio.saveMessage = 'Reset to defaults';
	window.setTimeout(() => {
		if (studio.saveMessage === 'Reset to defaults') studio.saveMessage = '';
	}, 2000);
}

function scheduleSaveMessage(message: string): void {
	window.setTimeout(() => {
		if (studio.saveMessage === message) studio.saveMessage = '';
	}, 2000);
}

export async function flashSaved(message = 'Saved'): Promise<void> {
	try {
		const response = await fetch('/api/studio/config', {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(cloneConfig(studio.config))
		});
		if (!response.ok) {
			studio.saveMessage = 'Save failed';
			scheduleSaveMessage('Save failed');
			return;
		}
		studio.saveMessage = message;
		scheduleSaveMessage(message);
	} catch {
		studio.saveMessage = 'Save failed';
		scheduleSaveMessage('Save failed');
	}
}
