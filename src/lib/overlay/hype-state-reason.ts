import type { HypeState } from '$lib/components/dashboard/studio-config';
import type { HypeThresholds } from '$lib/hype-engine/score';

const BASE_REASON: Record<HypeState, string> = {
	idle: 'warming up',
	active: 'chat heating up',
	hyped: 'peak energy',
	feral: 'feral mode'
};

/** Short OBS-readable label for why the pet is in this hype tier. */
export function hypeStateReason(
	state: HypeState,
	score: number,
	thresholds: HypeThresholds
): string {
	if (state === 'active' && score >= thresholds.t2 - 5) return 'almost hyped';
	if (state === 'hyped' && score >= thresholds.t3 - 10) return 'pushing feral';
	return BASE_REASON[state];
}
