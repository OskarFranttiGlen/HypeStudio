import { applyLiveHypeFromPoll } from '$lib/components/dashboard/studio-store.svelte';
import {
	sessionMismatch,
	startDashboardSessionPoll,
	readLastHype,
	type DashboardSessionPollOptions,
	type OverlayPollPayload
} from './session-poll';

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
