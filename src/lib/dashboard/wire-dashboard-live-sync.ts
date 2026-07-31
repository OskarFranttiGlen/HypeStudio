import type { HypeState } from '$lib/components/dashboard/studio-config';
import {
	sessionMismatch,
	startDashboardSessionPoll,
	type DashboardSessionPollOptions
} from '$lib/dashboard/session-poll';
import { wireSentimentMetricsRefresh } from '$lib/dashboard/wire-sentiment-metrics-refresh';

export interface WireDashboardLiveSyncDeps {
	userId: string;
	activeSessionId: string | null;
	applyLive: (state: HypeState, score: number) => void;
	onDecayChange?: (decay: {
		windowSeconds: number;
		thresholds: { t1: number; t2: number; t3: number };
	}) => void;
	invalidate: (key: string) => void;
	poll?: (options: DashboardSessionPollOptions) => { stop: () => void };
}

/**
 * Keep the dashboard as a simple live view of the overlay API.
 * Polling is independent from Supabase Realtime, layout invalidation, and OBS lifecycle.
 */
export function wireDashboardLiveSync(deps: WireDashboardLiveSyncDeps): () => void {
	const sentimentRefresh = wireSentimentMetricsRefresh({
		applyLive: deps.applyLive,
		invalidate: deps.invalidate
	});

	let currentSessionId = deps.activeSessionId;
	const poll = (deps.poll ?? startDashboardSessionPoll)({
		userId: deps.userId,
		onPayload: (payload) => {
			sentimentRefresh.applyLive(payload.state, payload.score);
			if (payload.decay) deps.onDecayChange?.(payload.decay);
			if (sessionMismatch(currentSessionId, payload.sessionId)) {
				currentSessionId = payload.sessionId;
				deps.invalidate('dashboard:session');
				deps.invalidate('dashboard:metrics');
			}
		}
	});

	return () => {
		poll.stop();
		sentimentRefresh.stop();
	};
}
