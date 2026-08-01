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

/** Per-segment fill 0–1 so small score drifts move the bar smoothly (like the overview meter). */
export function hypeBarSegmentFills(percent: number, segments = HYPE_BAR_SEGMENTS): number[] {
	const exact = Math.min(segments, Math.max(0, (percent / 100) * segments));
	return Array.from({ length: segments }, (_, index) => {
		const remaining = exact - index;
		if (remaining <= 0) return 0;
		if (remaining >= 1) return 1;
		return remaining;
	});
}

export function hypeBarColor(state: HypeState): string {
	return HYPE_BAR_COLORS[state];
}

export function hypeBarStatusText(state: HypeState): string {
	if (state === 'feral') return 'WILDCARD';
	return state.toUpperCase();
}
