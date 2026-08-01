import type { PetReaction } from './pet-reactions';

export type HypeState = 'idle' | 'active' | 'hyped' | 'feral';

export type ChatSentiment = 'hyped' | 'positive' | 'neutral' | 'angry' | 'negative';

export const HYPE_STATES: readonly HypeState[] = ['idle', 'active', 'hyped', 'feral'] as const;

export const CHAT_SENTIMENTS: readonly ChatSentiment[] = [
	'hyped',
	'positive',
	'neutral',
	'angry',
	'negative'
] as const;

const STATE_INTENSITY: Record<HypeState, number> = {
	idle: 0,
	active: 1,
	hyped: 2,
	feral: 3
};

export interface PetSlot {
	mode: 'default' | 'custom';
	defaultSrc: string;
	customSrc: string | null;
	customName: string | null;
}

export interface LevelConfig {
	label: string;
	hint: string;
	/** Minimum score to enter this state. Idle is always 0. */
	minScore: number;
	/** AI chat vibes that can trigger this pet (either-gate with minScore). */
	vibes: ChatSentiment[];
	pet: PetSlot;
}

export interface StudioConfig {
	petName: string;
	levels: Record<HypeState, LevelConfig>;
	reactions: PetReaction[];
	windowSeconds: number;
	roleWeights: {
		broadcaster: number;
		moderator: number;
		vip: number;
		subscriber: number;
		viewer: number;
	};
	eventWeights: {
		chat: number;
		subs: number;
		tips: number;
		raids: number;
	};
	overlay: {
		corner: 'bottom-left' | 'bottom-right' | 'top-left' | 'top-right';
		scale: number;
		opacity: number;
		/** 8-bit hype level + status bar below the pet. */
		hypeBar: boolean;
	};
	features: {
		soundAlerts: boolean;
		clipAutoSuggest: boolean;
		geminiSummaries: boolean;
		showFeralFlash: boolean;
		adaptiveThresholds: boolean;
	};
}

export interface ThresholdValidation {
	ok: boolean;
	errors: string[];
}

export function createDefaultPet(state: HypeState): PetSlot {
	return {
		mode: 'default',
		defaultSrc: `/pets/${state}.webp`,
		customSrc: null,
		customName: null
	};
}

export function createDefaultConfig(): StudioConfig {
	return {
		petName: 'Pip',
		levels: {
			idle: {
				label: 'Idle',
				hint: 'Low chat activity',
				minScore: 0,
				vibes: ['neutral'],
				pet: createDefaultPet('idle')
			},
			active: {
				label: 'Active',
				hint: 'Normal conversation',
				minScore: 15,
				vibes: ['positive'],
				pet: createDefaultPet('active')
			},
			hyped: {
				label: 'Hyped',
				hint: 'High engagement',
				minScore: 60,
				vibes: ['hyped'],
				pet: createDefaultPet('hyped')
			},
			feral: {
				label: 'Wildcard',
				hint: 'Peak hype energy',
				minScore: 180,
				vibes: ['angry', 'negative'],
				pet: createDefaultPet('feral')
			}
		},
		windowSeconds: 30,
		roleWeights: {
			broadcaster: 5,
			moderator: 3,
			vip: 2,
			subscriber: 1.2,
			viewer: 1
		},
		eventWeights: {
			chat: 1,
			subs: 3,
			tips: 5,
			raids: 4
		},
		overlay: {
			corner: 'bottom-right',
			scale: 100,
			opacity: 100,
			hypeBar: true
		},
		features: {
			soundAlerts: true,
			clipAutoSuggest: true,
			geminiSummaries: true,
			showFeralFlash: true,
			adaptiveThresholds: false
		},
		reactions: []
	};
}

export function validateLevelThresholds(
	levels: Record<HypeState, Pick<LevelConfig, 'minScore'>>
): ThresholdValidation {
	const errors: string[] = [];
	const idle = levels.idle.minScore;
	const active = levels.active.minScore;
	const hyped = levels.hyped.minScore;
	const feral = levels.feral.minScore;

	if (idle !== 0) errors.push('Idle minimum must be 0');
	if (active <= 0) errors.push('Active minimum must be greater than 0');
	if (!(active < hyped)) errors.push('Active minimum must be below Hyped');
	if (!(hyped < feral)) errors.push('Hyped minimum must be below Wildcard');
	for (const state of HYPE_STATES) {
		if (!Number.isFinite(levels[state].minScore) || levels[state].minScore < 0) {
			errors.push(`${state} minimum must be a non-negative number`);
		}
	}
	return { ok: errors.length === 0, errors };
}

export function validateLevelVibes(
	levels: Record<HypeState, Pick<LevelConfig, 'vibes'>>
): ThresholdValidation {
	const errors: string[] = [];
	const seen = new Map<ChatSentiment, HypeState>();

	for (const state of HYPE_STATES) {
		for (const vibe of levels[state].vibes) {
			if (!CHAT_SENTIMENTS.includes(vibe)) {
				errors.push(`${state} has unknown vibe "${vibe}"`);
				continue;
			}
			const owner = seen.get(vibe);
			if (owner) {
				errors.push(`"${vibe}" is assigned to both ${owner} and ${state}`);
			} else {
				seen.set(vibe, state);
			}
		}
	}

	return { ok: errors.length === 0, errors };
}

function moreIntenseState(a: HypeState, b: HypeState): HypeState {
	return STATE_INTENSITY[a] >= STATE_INTENSITY[b] ? a : b;
}

export function resolveVibeState(
	vibe: ChatSentiment | null,
	levels: Record<HypeState, Pick<LevelConfig, 'vibes'>>
): HypeState {
	if (!vibe) return 'idle';
	let match: HypeState = 'idle';
	for (const state of HYPE_STATES) {
		if (levels[state].vibes.includes(vibe)) {
			match = moreIntenseState(state, match);
		}
	}
	return match;
}

export function resolvePetState(
	score: number,
	vibe: ChatSentiment | null,
	levels: Record<HypeState, Pick<LevelConfig, 'minScore' | 'vibes'>>
): HypeState {
	const scoreState = resolveHypeState(score, levels);
	const vibeState = resolveVibeState(vibe, levels);
	return moreIntenseState(scoreState, vibeState);
}

export function resolveHypeState(
	score: number,
	levels: Record<HypeState, Pick<LevelConfig, 'minScore'>>
): HypeState {
	if (score >= levels.feral.minScore) return 'feral';
	if (score >= levels.hyped.minScore) return 'hyped';
	if (score >= levels.active.minScore) return 'active';
	return 'idle';
}

export function petSrcFor(pet: PetSlot): string {
	if (pet.mode === 'custom' && pet.customSrc) return pet.customSrc;
	return pet.defaultSrc;
}

export function applyPetUpload(pet: PetSlot, dataUrl: string, fileName: string): PetSlot {
	return {
		...pet,
		mode: 'custom',
		customSrc: dataUrl,
		customName: fileName
	};
}

export function resetPetToDefault(pet: PetSlot): PetSlot {
	return {
		...pet,
		mode: 'default',
		customSrc: null,
		customName: null
	};
}

export function readFileAsDataUrl(file: File): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => {
			if (typeof reader.result === 'string') resolve(reader.result);
			else reject(new Error('Expected data URL string'));
		};
		reader.onerror = () => reject(reader.error ?? new Error('Failed to read file'));
		reader.readAsDataURL(file);
	});
}

export function isAllowedPetFile(file: File): boolean {
	const allowed = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
	return allowed.includes(file.type) && file.size <= 2_000_000;
}

/** Deep-clone plain config data out of Svelte $state proxies. */
export function cloneConfig<T>(value: T): T {
	return JSON.parse(JSON.stringify(value)) as T;
}

export type HypePreset = 'default' | 'relaxed' | 'sensitive';

export const HYPE_PRESET_OPTIONS: readonly { id: HypePreset; label: string; hint: string }[] = [
	{ id: 'default', label: 'Balanced', hint: 'Works for most streams' },
	{ id: 'relaxed', label: 'Chill', hint: 'Harder to hit hyped/feral' },
	{ id: 'sensitive', label: 'Spicy', hint: 'Pet reacts faster' }
] as const;

export function hypePresetScores(preset: HypePreset): Record<HypeState, number> {
	switch (preset) {
		case 'relaxed':
			return { idle: 0, active: 25, hyped: 90, feral: 240 };
		case 'sensitive':
			return { idle: 0, active: 10, hyped: 40, feral: 120 };
		default:
			return { idle: 0, active: 15, hyped: 60, feral: 180 };
	}
}

export function applyHypePreset(
	levels: Record<HypeState, LevelConfig>,
	preset: HypePreset
): Record<HypeState, LevelConfig> {
	const scores = hypePresetScores(preset);
	return Object.fromEntries(
		HYPE_STATES.map((state) => [state, { ...levels[state], minScore: scores[state] }])
	) as Record<HypeState, LevelConfig>;
}
