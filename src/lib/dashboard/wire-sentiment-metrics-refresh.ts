import type { HypeState } from '$lib/components/dashboard/studio-config';
import {
	scheduleSentimentMetricsRefresh,
	shouldScheduleSentimentRefresh
} from '$lib/dashboard/sentiment-metrics-refresh';

export interface WireSentimentMetricsRefreshDeps {
	applyLive: (state: HypeState, score: number) => void;
	invalidate: (key: string) => void;
}

/** Wrap live hype updates and refresh Chat insights after spike-tier transitions. */
export function wireSentimentMetricsRefresh(deps: WireSentimentMetricsRefreshDeps): {
	applyLive: (state: HypeState, score: number) => void;
	stop: () => void;
} {
	let lastHypeState: HypeState | null = null;
	let cancelRefresh: (() => void) | null = null;

	const applyLive = (state: HypeState, score: number): void => {
		deps.applyLive(state, score);
		if (shouldScheduleSentimentRefresh(lastHypeState, state)) {
			cancelRefresh?.();
			cancelRefresh = scheduleSentimentMetricsRefresh(deps.invalidate);
		}
		lastHypeState = state;
	};

	return {
		applyLive,
		stop: () => {
			cancelRefresh?.();
			cancelRefresh = null;
		}
	};
}
