import type { SupabaseClient } from '@supabase/supabase-js';
import type { HypeState } from '$lib/components/dashboard/studio-config';
import { startOverlaySync } from '$lib/overlay/overlay-sync';
import { defaultOverlayPayload, type OverlayStatePayload } from '$lib/overlay/session';
import { readLastHype } from './session-poll';

export interface DashboardOverlaySyncDeps {
	userId: string;
	activeSessionId: string | null;
	supabase: SupabaseClient;
	applyLive: (state: HypeState, score: number) => void;
	onSessionChange?: (sessionId: string | null) => void;
}

async function fetchOverlayState(userId: string): Promise<OverlayStatePayload> {
	const res = await fetch(`/api/overlay/${userId}`, { cache: 'no-store' });
	if (!res.ok) throw new Error('overlay fetch failed');
	return (await res.json()) as OverlayStatePayload;
}

/**
 * Drive the dashboard studio store from the SAME engine the OBS overlay uses
 * (Supabase Realtime + soft-decay + 5s poll), so the dashboard pet/score and
 * the on-stream overlay match 1:1 in real time.
 */
export function wireDashboardOverlaySync(deps: DashboardOverlaySyncDeps): () => void {
	const cached = readLastHype(deps.userId);
	const initial: OverlayStatePayload = {
		...defaultOverlayPayload(deps.userId),
		sessionId: deps.activeSessionId,
		state: cached?.state ?? 'idle',
		score: cached?.score ?? 0,
		live: Boolean(deps.activeSessionId)
	};

	const callbacks: {
		onUpdate: (state: HypeState, score: number) => void;
		onSessionChange?: (sessionId: string | null) => void;
	} = {
		onUpdate: (state, score) => deps.applyLive(state, score)
	};
	if (deps.onSessionChange) {
		callbacks.onSessionChange = deps.onSessionChange;
	}

	const sync = startOverlaySync({
		userId: deps.userId,
		initial,
		supabase: deps.supabase,
		fetchState: () => fetchOverlayState(deps.userId),
		callbacks
	});

	return () => sync.stop();
}
