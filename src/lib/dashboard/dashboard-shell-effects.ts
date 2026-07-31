import type { HypeState, StudioConfig } from '$lib/components/dashboard/studio-config';
import { fetchDashboardShell, resetDashboardShellCache } from './shell-cache';
import { shouldSeedHypeFromInitial, type LiveHypeStore } from './live-hype';

export interface WireShellLoadDeps {
	overlayUserId: string;
	activeSessionId: string | null;
	studio: LiveHypeStore;
	hydrateStudioConfig: (config: StudioConfig) => void;
	applyLive: (state: HypeState, score: number) => void;
	setMessageCount: (count: string | null) => void;
}

/** Load dashboard shell extras; ignore fetch failures so overlay sync still owns hype. */
export function wireDashboardShellLoad(deps: WireShellLoadDeps): () => void {
	let cancelled = false;
	void fetchDashboardShell(deps.overlayUserId, deps.activeSessionId)
		.then((shell) => {
			if (cancelled) return;
			deps.hydrateStudioConfig(shell.studioConfig);
			deps.setMessageCount(shell.messageCount);
			if (shell.hypeState && shouldSeedHypeFromInitial(deps.studio)) {
				deps.applyLive(shell.hypeState.state as HypeState, shell.hypeState.score);
			}
		})
		.catch(() => {
			/* keep last known config */
		});

	return () => {
		cancelled = true;
	};
}

/** Refresh SSR session/metrics when the dashboard tab regains focus. */
export function wireDashboardVisibilityRefresh(invalidate: (key: string) => void): () => void {
	const onVisible = (): void => {
		if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
		resetDashboardShellCache();
		void invalidate('dashboard:session');
		void invalidate('dashboard:metrics');
	};
	if (typeof document !== 'undefined') document.addEventListener('visibilitychange', onVisible);
	if (typeof window !== 'undefined') window.addEventListener('focus', onVisible);

	return () => {
		if (typeof document !== 'undefined')
			document.removeEventListener('visibilitychange', onVisible);
		if (typeof window !== 'undefined') window.removeEventListener('focus', onVisible);
	};
}
