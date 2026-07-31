import { DEFAULT_THRESHOLDS, resolveScoreState, type HypeThresholds } from '$lib/hype-engine/score';
import type { HypeState } from '$lib/components/dashboard/studio-config';

/** Default rolling window when overlay payload omits hype_config. */
export const DEFAULT_SOFT_DECAY_WINDOW_SECONDS = 30;

/** Client tick rate for interpolating between authoritative server samples. */
export const SOFT_DECAY_TICK_MS = 250;

export interface SoftDecayAuthority {
	score: number;
	updatedAtMs: number;
	windowSeconds: number;
	thresholds: HypeThresholds;
}

export interface SoftDecayDisplay {
	score: number;
	state: HypeState;
}

/**
 * Interpolate display score from the last authoritative server sample.
 * Server remains source of truth on each update; this only smooths quiet periods.
 */
export function softDecayHype(authority: SoftDecayAuthority, nowMs: number): SoftDecayDisplay {
	const windowSeconds = Math.max(0, authority.windowSeconds);
	const authScore = Math.max(0, authority.score);
	const ageSeconds = Math.max(0, (nowMs - authority.updatedAtMs) / 1000);

	let score = authScore;
	if (windowSeconds > 0 && ageSeconds >= windowSeconds) {
		score = 0;
	} else if (windowSeconds > 0 && ageSeconds > 0) {
		score = authScore * (1 - ageSeconds / windowSeconds);
	}

	return {
		score,
		state: resolveScoreState(score, authority.thresholds ?? DEFAULT_THRESHOLDS)
	};
}

export function softDecayConfigFromPayload(payload: {
	windowSeconds?: number | null;
	thresholds?: Partial<HypeThresholds> | null;
}): Pick<SoftDecayAuthority, 'windowSeconds' | 'thresholds'> {
	return {
		windowSeconds: payload.windowSeconds ?? DEFAULT_SOFT_DECAY_WINDOW_SECONDS,
		thresholds: {
			t1: Number(payload.thresholds?.t1 ?? DEFAULT_THRESHOLDS.t1),
			t2: Number(payload.thresholds?.t2 ?? DEFAULT_THRESHOLDS.t2),
			t3: Number(payload.thresholds?.t3 ?? DEFAULT_THRESHOLDS.t3)
		}
	};
}
