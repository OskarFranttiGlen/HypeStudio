import type { HypeState, LevelConfig } from './studio-config';

type LevelMins = Record<HypeState, Pick<LevelConfig, 'minScore'>>;

export interface ScoreBand {
	min: number;
	max: number;
}

const HYPE_ORDER: readonly HypeState[] = ['idle', 'active', 'hyped', 'feral'] as const;

/** Inclusive score band that resolves to the given hype state. */
export function scoreBandForState(state: HypeState, levels: LevelMins): ScoreBand {
	const min = Math.max(0, levels[state].minScore);
	if (state === 'feral') {
		const span = Math.max(40, levels.feral.minScore - levels.hyped.minScore);
		return { min, max: min + span };
	}
	const index = HYPE_ORDER.indexOf(state);
	const next = HYPE_ORDER[index + 1];
	if (!next) return { min, max: min };
	return { min, max: Math.max(min, levels[next].minScore - 1) };
}

/**
 * Tight drift window near the floor of a state band.
 * Full bands (e.g. hyped 60–179) feel too wild for preview wobble.
 */
export function wobbleBandForState(state: HypeState, levels: LevelMins): ScoreBand {
	const full = scoreBandForState(state, levels);
	const span = full.max - full.min;
	if (span <= 2) return full;
	/** Tiny drift — wide bands made the Overview sparkline look like a sine wave. */
	const width = Math.min(4, Math.max(2, Math.round(span * 0.05)));
	return { min: full.min, max: full.min + width };
}

/** Representative score that lands in the given hype band. */
export function previewScoreForState(state: HypeState, levels: LevelMins): number {
	const band = wobbleBandForState(state, levels);
	return Math.round((band.min + band.max) / 2);
}

export function maxPreviewScore(levels: LevelMins, currentScore: number): number {
	const feralBand = scoreBandForState('feral', levels);
	return Math.max(feralBand.max, levels.feral.minScore, currentScore, 300);
}

/**
 * Map phase in [0, 1) to a score that eases up and down inside the band.
 * phase 0 → min, 0.25 → max, 0.5 → min, …
 */
export function scoreAtWobblePhase(band: ScoreBand, phase01: number): number {
	const span = band.max - band.min;
	if (span <= 0) return band.min;
	const phase = ((phase01 % 1) + 1) % 1;
	const wave = Math.abs(Math.sin(phase * Math.PI * 2));
	return Math.round(band.min + wave * span);
}

export interface ScoreWobbleHandle {
	stop: () => void;
}

/** Tick score up/down inside a band until stopped. */
export function startScoreWobble(
	band: ScoreBand,
	onScore: (score: number) => void,
	options?: {
		periodMs?: number;
		tickMs?: number;
		now?: () => number;
	}
): ScoreWobbleHandle {
	const periodMs = options?.periodMs ?? 14_000;
	const tickMs = options?.tickMs ?? 450;
	const now = options?.now ?? Date.now;
	const startedAt = now();

	const tick = (): void => {
		const elapsed = now() - startedAt;
		const phase = (elapsed % periodMs) / periodMs;
		onScore(scoreAtWobblePhase(band, phase));
	};

	tick();
	const id = setInterval(tick, tickMs);
	return {
		stop: () => {
			clearInterval(id);
		}
	};
}
