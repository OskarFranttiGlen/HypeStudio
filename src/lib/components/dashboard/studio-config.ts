export type HypeState = 'idle' | 'active' | 'hyped' | 'feral';

export const HYPE_STATES: readonly HypeState[] = [
	'idle',
	'active',
	'hyped',
	'feral'
] as const;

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
	pet: PetSlot;
}

export interface StudioConfig {
	petName: string;
	levels: Record<HypeState, LevelConfig>;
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
		defaultSrc: `/pets/default-${state}.svg`,
		customSrc: null,
		customName: null
	};
}

export function createDefaultConfig(): StudioConfig {
	return {
		petName: 'Hypebeast',
		levels: {
			idle: {
				label: 'Idle',
				hint: 'Low chat activity',
				minScore: 0,
				pet: createDefaultPet('idle')
			},
			active: {
				label: 'Active',
				hint: 'Normal conversation',
				minScore: 15,
				pet: createDefaultPet('active')
			},
			hyped: {
				label: 'Hyped',
				hint: 'High engagement',
				minScore: 60,
				pet: createDefaultPet('hyped')
			},
			feral: {
				label: 'Feral',
				hint: 'Peak hype energy',
				minScore: 180,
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
			opacity: 100
		},
		features: {
			soundAlerts: true,
			clipAutoSuggest: true,
			geminiSummaries: true,
			showFeralFlash: true,
			adaptiveThresholds: false
		}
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
	if (!(hyped < feral)) errors.push('Hyped minimum must be below Feral');
	for (const state of HYPE_STATES) {
		if (!Number.isFinite(levels[state].minScore) || levels[state].minScore < 0) {
			errors.push(`${state} minimum must be a non-negative number`);
		}
	}
	return { ok: errors.length === 0, errors };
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
	return file.type.startsWith('image/') && file.size <= 2_000_000;
}

/** Deep-clone plain config data out of Svelte $state proxies. */
export function cloneConfig<T>(value: T): T {
	return JSON.parse(JSON.stringify(value)) as T;
}
