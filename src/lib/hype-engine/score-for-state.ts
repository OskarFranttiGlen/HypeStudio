import type { HypeState } from '$lib/components/dashboard/studio-config';
import { DEFAULT_THRESHOLDS, type HypeThresholds } from '$lib/hype-engine/score';

/** Score that satisfies the target state for the given thresholds (admin simulate + tests). */
export function scoreForHypeState(
	state: HypeState,
	thresholds: HypeThresholds = DEFAULT_THRESHOLDS
): number {
	switch (state) {
		case 'idle':
			return 0;
		case 'active':
			return thresholds.t1 + 5;
		case 'hyped':
			return thresholds.t2 + 10;
		case 'feral':
			return thresholds.t3 + 20;
	}
}
