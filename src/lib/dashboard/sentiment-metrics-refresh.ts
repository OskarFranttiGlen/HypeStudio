import type { HypeState } from '$lib/components/dashboard/studio-config';
import { isSpikeHypeState } from '$lib/hype-engine/spike-state';

export { isSpikeHypeState };

/** Refresh delays (ms) after a spike transition — covers Gemini p50..p99 latency. */
const REFRESH_DELAYS_MS = [3_000, 7_000, 12_000];

/** True when live hype enters a spike tier (hyped/feral), including hyped → feral. */
export function shouldScheduleSentimentRefresh(
	previous: HypeState | null,
	next: HypeState
): boolean {
	return isSpikeHypeState(next) && previous !== next;
}

/**
 * Retry-refresh SSR metrics so Chat insights appear even when Gemini is slow.
 * Fires at 3s, 7s, 12s after a spike transition; stops early when cancelled.
 */
export function scheduleSentimentMetricsRefresh(
	invalidate: (key: string) => void,
	options?: { delaysMs?: readonly number[] }
): () => void {
	const delays = options?.delaysMs ?? REFRESH_DELAYS_MS;
	const timers: ReturnType<typeof setTimeout>[] = [];
	let cancelled = false;

	for (const delay of delays) {
		timers.push(
			setTimeout(() => {
				if (!cancelled) void invalidate('dashboard:metrics');
			}, delay)
		);
	}

	return () => {
		cancelled = true;
		for (const timer of timers) clearTimeout(timer);
	};
}
