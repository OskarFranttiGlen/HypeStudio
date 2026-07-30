import {
	applyPetUpload,
	cloneConfig,
	createDefaultConfig,
	isAllowedPetFile,
	readFileAsDataUrl,
	resetPetToDefault,
	resolvePetState,
	type ChatSentiment,
	type HypeState,
	type StudioConfig,
	validateLevelThresholds,
	validateLevelVibes
} from './studio-config';
import {
	applyHypeConfigPayload,
	studioConfigToPayload,
	type HypeConfigPayload
} from './hype-config-persist';

/** Shared mock studio config — mutates drive the whole dashboard UI. */
export const studio = $state({
	config: createDefaultConfig(),
	sessionScore: 142,
	sessionVibe: 'hyped' as ChatSentiment | null,
	saveMessage: '' as string,
	levelErrors: [] as string[],
	configEpoch: 0
});

export function currentHypeState(): HypeState {
	return resolvePetState(studio.sessionScore, studio.sessionVibe, studio.config.levels);
}

export function setSessionScore(score: number): void {
	studio.sessionScore = Math.max(0, score);
	publishCurrentOverlay();
}

export function setSessionVibe(vibe: ChatSentiment | null): void {
	studio.sessionVibe = vibe;
	publishCurrentOverlay();
}

let overlayOwnerId: string | null = null;

export function setOverlayOwnerId(userId: string): void {
	overlayOwnerId = userId;
	publishCurrentOverlay();
}

function publishCurrentOverlay(): void {
	if (!overlayOwnerId || typeof window === 'undefined') return;
	void import('$lib/overlay/broadcast').then(({ publishOverlayHype }) => {
		if (!overlayOwnerId) return;
		publishOverlayHype(overlayOwnerId, currentHypeState(), studio.sessionScore);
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
	const dataUrl = await readFileAsDataUrl(file);
	const next = cloneConfig(studio.config);
	next.levels[state].pet = applyPetUpload(next.levels[state].pet, dataUrl, file.name);
	studio.config = next;
	return null;
}

/** Apply a Gemini-generated data URL as the custom sprite for a state. */
export function applyGeneratedPet(state: HypeState, dataUrl: string, mime: string): void {
	const ext = mime.includes('webp') ? 'webp' : mime.includes('jpeg') ? 'jpg' : 'png';
	const next = cloneConfig(studio.config);
	next.levels[state].pet = applyPetUpload(
		next.levels[state].pet,
		dataUrl,
		`gemini-${state}.${ext}`
	);
	studio.config = next;
}

export function clearPetUpload(state: HypeState): void {
	const next = cloneConfig(studio.config);
	next.levels[state].pet = resetPetToDefault(next.levels[state].pet);
	studio.config = next;
}

export function hydrateStudioConfig(payload: HypeConfigPayload): void {
	studio.config = applyHypeConfigPayload(studio.config, payload);
	studio.levelErrors = [];
	studio.configEpoch += 1;
}

export function resetConfig(): void {
	studio.config = createDefaultConfig();
	studio.sessionVibe = 'hyped';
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
			body: JSON.stringify(studioConfigToPayload(studio.config))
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
