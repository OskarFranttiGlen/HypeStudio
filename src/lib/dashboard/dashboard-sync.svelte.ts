import { untrack } from 'svelte';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { OverlayHypeSubscription } from '$lib/overlay/realtime';
import {
	applyHypePayload,
	parseInitialHypeState,
	startDashboardHypeSync,
	type DashboardHypeSyncOptions,
	type LiveHypeStore
} from './live-hype';
import {
	readLastHype,
	sessionMismatch,
	startDashboardSessionPoll,
	type DashboardSessionPollOptions
} from './session-poll';

export interface DashboardLiveSyncDeps {
	supabase: SupabaseClient;
	store: LiveHypeStore;
	authBypass: () => boolean;
	overlayUserId: () => string | null;
	activeSessionId: () => string | null;
	shellReady: () => boolean;
	initialHypeState: () => { state: string; score: number } | null;
	/** Invalidate layout/page SSR when the polled session differs from SSR state. */
	refreshSessions: () => void;
	realtime?: (options: DashboardHypeSyncOptions) => OverlayHypeSubscription;
	poll?: (options: DashboardSessionPollOptions) => { stop: () => void };
}

/**
 * Dashboard live wiring: Realtime (session-filtered, fast path) plus a user-scoped
 * backup poll. The poll also discovers sessions that appear after page load
 * (e.g. admin simulate) and asks SvelteKit to re-run SSR so metrics attach.
 */
export function startDashboardLiveSync(deps: DashboardLiveSyncDeps): void {
	const realtime = deps.realtime ?? ((options) => startDashboardHypeSync(options));
	const poll = deps.poll ?? startDashboardSessionPoll;
	// Sentinel: must differ from any payload sessionId, including null (session ended).
	const refreshUnset = Symbol('refresh-unset');
	let lastRefreshFor: string | null | typeof refreshUnset = refreshUnset;

	$effect(() => {
		if (deps.authBypass() || !deps.shellReady()) return;

		const sessionId = deps.activeSessionId();
		// Poll owns score when SSR has no session yet — never wipe a fresher poll here.
		if (!sessionId) return;

		// initialHypeState is untracked so a late shell hydrate cannot restart Realtime
		// and re-seed a stale cached idle/0 over live poll data.
		const initial = untrack(() => parseInitialHypeState(deps.initialHypeState()));
		let sync = realtime({
			supabase: deps.supabase,
			sessionId,
			initial,
			store: deps.store
		});

		// Background tabs drop Realtime; resubscribe when the user returns.
		const onVisible = (): void => {
			if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
			sync.stop();
			sync = realtime({
				supabase: deps.supabase,
				sessionId,
				initial: null,
				store: deps.store
			});
		};
		if (typeof document !== 'undefined') {
			document.addEventListener('visibilitychange', onVisible);
		}

		return () => {
			if (typeof document !== 'undefined') {
				document.removeEventListener('visibilitychange', onVisible);
			}
			sync.stop();
		};
	});

	// Poll does not wait on shellReady — flipping shellReady during layout
	// revalidation must not pause the only path that mirrors OBS score.
	$effect(() => {
		if (deps.authBypass()) return;

		const userId = deps.overlayUserId();
		if (!userId) return;

		// Instant paint after leaving /dashboard — sessionStorage last sample.
		const cached = readLastHype(userId);
		if (cached) applyHypePayload(deps.store, { state: cached.state, score: cached.score });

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
