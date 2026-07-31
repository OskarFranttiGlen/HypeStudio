import type { HypeState } from '$lib/components/dashboard/studio-config';

const DEFAULT_SENTIMENT_REFRESH_MS = 3_000;

export function isSpikeHypeState(state: HypeState): boolean {
	return state === 'hyped' || state === 'feral';
}

/** True when live hype enters a spike tier (hyped/feral), including hyped → feral. */
export function shouldScheduleSentimentRefresh(
	previous: HypeState | null,
	next: HypeState
): boolean {
	return isSpikeHypeState(next) && previous !== next;
}

/** Refresh SSR metrics after Gemini has time to write sentiment_summaries. */
export function scheduleSentimentMetricsRefresh(
	invalidate: (key: string) => void,
	options?: { delayMs?: number }
): () => void {
	const delayMs = options?.delayMs ?? DEFAULT_SENTIMENT_REFRESH_MS;
	const timer = setTimeout(() => {
		void invalidate('dashboard:metrics');
	}, delayMs);
	return () => clearTimeout(timer);
}
