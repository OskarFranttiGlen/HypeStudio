import type { HypeState } from '$lib/components/dashboard/studio-config';
import type { HypeThresholds } from '$lib/hype-engine/score';

export const HYPE_BAR_SEGMENTS = 10;

const HYPE_BAR_COLORS: Record<HypeState, string> = {
	idle: '#8b949e',
	active: '#38bdf8',
	hyped: '#53fc18',
	feral: '#fbbf24'
};

/** Score as percent of the feral threshold; feral pegs the bar at 100. */
export function hypeBarPercent(score: number, thresholds: HypeThresholds): number {
	if (thresholds.t3 <= 0) return score > 0 ? 100 : 0;
	return Math.min(100, Math.max(0, Math.round((score / thresholds.t3) * 100)));
}

export function hypeBarFilledSegments(percent: number, segments = HYPE_BAR_SEGMENTS): number {
	return Math.min(segments, Math.max(0, Math.round((percent / 100) * segments)));
}

export function hypeBarColor(state: HypeState): string {
	return HYPE_BAR_COLORS[state];
}

export function hypeBarStatusText(state: HypeState): string {
	return state.toUpperCase();
}
