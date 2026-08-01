import type { HypeState } from '$lib/components/dashboard/studio-config';

const STATE_RANK: Record<HypeState, number> = {
	idle: 0,
	active: 1,
	hyped: 2,
	feral: 3
};

/** Ordinal rank for comparing hype intensity (idle = 0, feral = 3). */
export function hypeStateRank(state: HypeState): number {
	return STATE_RANK[state];
}

export function isHypeStateIncrease(prev: HypeState, next: HypeState): boolean {
	return hypeStateRank(next) > hypeStateRank(prev);
}

/** One-line retro toast when hype tier jumps upward. Empty when flat or decaying. */
export function hypeSpikeToastText(prev: HypeState, next: HypeState): string {
	if (!isHypeStateIncrease(prev, next)) return '';
	if (next === 'active') return 'HYPE SPIKE';
	if (next === 'feral') return 'WILDCARD';
	return next.toUpperCase();
}
