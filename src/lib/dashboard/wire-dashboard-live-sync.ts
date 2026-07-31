import type { SupabaseClient } from '@supabase/supabase-js';
import type { HypeState } from '$lib/components/dashboard/studio-config';
import { wireDashboardOverlaySync } from '$lib/dashboard/dashboard-overlay-sync';
import { wireSentimentMetricsRefresh } from '$lib/dashboard/wire-sentiment-metrics-refresh';

export interface WireDashboardLiveSyncDeps {
	userId: string;
	activeSessionId: string | null;
	supabase: SupabaseClient;
	applyLive: (state: HypeState, score: number) => void;
	onDecayChange?: (decay: {
		windowSeconds: number;
		thresholds: { t1: number; t2: number; t3: number };
	}) => void;
	invalidate: (key: string) => void;
}

/**
 * Compose the dashboard live sync: overlay engine (Realtime + soft-decay + poll)
 * wrapped by the sentiment-metrics refresh so Chat insights appear after spikes.
 * Returns a single stop function for the layout $effect cleanup.
 */
export function wireDashboardLiveSync(deps: WireDashboardLiveSyncDeps): () => void {
	const sentimentRefresh = wireSentimentMetricsRefresh({
		applyLive: deps.applyLive,
		invalidate: deps.invalidate
	});

	const overlayDeps: Parameters<typeof wireDashboardOverlaySync>[0] = {
		userId: deps.userId,
		activeSessionId: deps.activeSessionId,
		supabase: deps.supabase,
		applyLive: sentimentRefresh.applyLive,
		onSessionChange: () => {
			deps.invalidate('dashboard:session');
			deps.invalidate('dashboard:metrics');
		}
	};
	if (deps.onDecayChange) {
		overlayDeps.onDecayChange = deps.onDecayChange;
	}

	const stopSync = wireDashboardOverlaySync(overlayDeps);

	return () => {
		stopSync();
		sentimentRefresh.stop();
	};
}
