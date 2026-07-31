import { applyHypePayload, type LiveHypeStore } from './live-hype';
import {
	sessionMismatch,
	startDashboardSessionPoll,
	type DashboardSessionPollOptions
} from './session-poll';

export interface DashboardLiveSyncDeps {
	store: LiveHypeStore;
	authBypass: () => boolean;
	overlayUserId: () => string | null;
	activeSessionId: () => string | null;
	/** Invalidate layout/page SSR when the polled session differs from SSR state. */
	refreshSessions: () => void;
	poll?: (options: DashboardSessionPollOptions) => { stop: () => void };
}

/**
 * Demo dashboard live wiring: poll overlay state every 5s.
 * Applies score/state to the studio store and refreshes SSR when the session appears/ends.
 */
export function startDashboardLiveSync(deps: DashboardLiveSyncDeps): void {
	const poll = deps.poll ?? startDashboardSessionPoll;
	const refreshUnset = Symbol('refresh-unset');
	let lastRefreshFor: string | null | typeof refreshUnset = refreshUnset;

	$effect(() => {
		if (deps.authBypass()) return;

		const userId = deps.overlayUserId();
		if (!userId) return;

		const sessionId = deps.activeSessionId();
		const handle = poll({
			userId,
			onPayload: (payload) => {
				applyHypePayload(deps.store, { state: payload.state, score: payload.score });
				if (sessionMismatch(sessionId, payload.sessionId) && lastRefreshFor !== payload.sessionId) {
					lastRefreshFor = payload.sessionId;
					deps.refreshSessions();
				}
			}
		});

		return () => handle.stop();
	});
}
