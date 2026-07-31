import { applyLiveHypeFromPoll } from '$lib/components/dashboard/studio-store.svelte';
import {
	sessionMismatch,
	startDashboardSessionPoll,
	readLastHype,
	parseOverlayPollPayload,
	type DashboardSessionPollOptions,
	type OverlayPollPayload
} from './session-poll';
import { resetDashboardShellCache } from './shell-cache';

export interface DashboardLivePollDeps {
	userId: string;
	activeSessionId: string | null;
	refreshSessions: () => void;
	poll?: (options: DashboardSessionPollOptions) => { stop: () => void };
}

const refreshUnset = Symbol('refresh-unset');

/**
 * Start overlay poll for dashboard live hype. Caller must run inside a Svelte $effect
 * (or onMount) so cleanup runs when session/user changes.
 */
export function wireDashboardLivePoll(deps: DashboardLivePollDeps): () => void {
	const poll = deps.poll ?? startDashboardSessionPoll;
	let lastRefreshFor: string | null | typeof refreshUnset = refreshUnset;

	const cached = readLastHype(deps.userId);
	if (cached) applyLiveHypeFromPoll(cached.state, cached.score);

	const sessionId = deps.activeSessionId;
	const handle = poll({
		userId: deps.userId,
		onPayload: (payload: OverlayPollPayload) => {
			applyLiveHypeFromPoll(payload.state, payload.score);
			if (sessionMismatch(sessionId, payload.sessionId) && lastRefreshFor !== payload.sessionId) {
				lastRefreshFor = payload.sessionId;
				deps.refreshSessions();
			}
		}
	});

	return () => handle.stop();
}

export interface DashboardVisibilityDeps {
	userId: string;
	invalidate: (key: string) => void;
	applyLive: (state: OverlayPollPayload['state'], score: number) => void;
	fetchImpl?: typeof fetch;
}

/**
 * Refresh dashboard data when the tab becomes visible again — covers the case
 * where a simulated state changed in another tab/window while this dashboard
 * was hidden and the 5s poll was throttled. Resets the shell cache, invalidates
 * SSR-loaded metrics/session, and forces a fresh overlay poll into the studio
 * store so the Hype status card reflects the latest state immediately.
 */
export function refreshDashboardOnVisible(deps: DashboardVisibilityDeps): void {
	resetDashboardShellCache();
	deps.invalidate('dashboard:session');
	deps.invalidate('dashboard:metrics');
	const fetchImpl = deps.fetchImpl ?? fetch;
	void fetchImpl(`/api/overlay/${deps.userId}`, { cache: 'no-store' })
		.then((res) => (res.ok ? res.json() : null))
		.then((body) => {
			const parsed = body ? parseOverlayPollPayload(body) : null;
			if (parsed) deps.applyLive(parsed.state, parsed.score);
		})
		.catch(() => {
			/* poll will retry */
		});
}
