import type { HypeState } from '$lib/components/dashboard/studio-config';
import { refreshDashboardOnVisible } from './dashboard-sync';

export interface DashboardVisibilitySyncOptions {
	userId: string;
	invalidate: (key: string) => void;
	applyLive: (state: HypeState, score: number) => void;
}

/**
 * Wire `visibilitychange`/`focus` so the dashboard refreshes the moment the
 * tab/window regains focus — covers simulated state changes made while the
 * dashboard was hidden and the 5s poll was throttled. Caller must run inside a
 * Svelte `$effect` so the returned cleanup runs on teardown.
 */
export function wireDashboardVisibilitySync(opts: DashboardVisibilitySyncOptions): () => void {
	const onVisible = (): void => {
		if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
		refreshDashboardOnVisible({
			userId: opts.userId,
			invalidate: opts.invalidate,
			applyLive: opts.applyLive
		});
	};

	if (typeof document !== 'undefined') document.addEventListener('visibilitychange', onVisible);
	if (typeof window !== 'undefined') window.addEventListener('focus', onVisible);

	return () => {
		if (typeof document !== 'undefined')
			document.removeEventListener('visibilitychange', onVisible);
		if (typeof window !== 'undefined') window.removeEventListener('focus', onVisible);
	};
}
