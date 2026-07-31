import type { SupabaseClient } from '@supabase/supabase-js';
import type { HypeState } from '$lib/components/dashboard/studio-config';
import type { OverlayDecayConfig } from '$lib/overlay/session';
import { persistLastHype, readLastHype } from '$lib/overlay/last-hype';
import { startOverlaySync } from '$lib/overlay/overlay-sync';
import { defaultOverlayPayload, type OverlayStatePayload } from '$lib/overlay/session';

export interface DashboardOverlaySyncDeps {
	userId: string;
	activeSessionId: string | null;
	supabase: SupabaseClient;
	applyLive: (state: HypeState, score: number) => void;
	onDecayChange?: (decay: OverlayDecayConfig) => void;
	onSessionChange?: (sessionId: string | null) => void;
}

async function fetchOverlayState(userId: string): Promise<OverlayStatePayload> {
	const res = await fetch(`/api/overlay/${userId}`, { cache: 'no-store' });
	if (!res.ok) throw new Error('overlay fetch failed');
	return (await res.json()) as OverlayStatePayload;
}

function rememberPayload(userId: string, payload: OverlayStatePayload): void {
	if (payload.preview) return;
	persistLastHype(userId, {
		state: payload.state,
		score: payload.score,
		sessionId: payload.sessionId ?? null,
		updatedAt: payload.updatedAt ?? null,
		simulatedUntil: payload.simulatedUntil ?? null
	});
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
		sessionId: deps.activeSessionId ?? cached?.sessionId ?? null,
		state: cached?.state ?? 'idle',
		score: cached?.score ?? 0,
		live: Boolean(deps.activeSessionId ?? cached?.sessionId),
		updatedAt: cached?.updatedAt ?? null,
		simulatedUntil: cached?.simulatedUntil ?? null
	};

	// Don't apply cached state to the store — it may be stale. Let the first
	// poll (or shell seed) drive the store so dashboard matches OBS from the start.
	const callbacks: {
		onUpdate: (state: HypeState, score: number) => void;
		onDecayChange?: (decay: OverlayDecayConfig) => void;
		onSessionChange?: (sessionId: string | null) => void;
	} = {
		onUpdate: (state, score) => deps.applyLive(state, score)
	};
	if (deps.onDecayChange) {
		callbacks.onDecayChange = deps.onDecayChange;
	}
	if (deps.onSessionChange) {
		callbacks.onSessionChange = deps.onSessionChange;
	}

	const sync = startOverlaySync({
		userId: deps.userId,
		initial,
		supabase: deps.supabase,
		fetchState: async () => {
			const payload = await fetchOverlayState(deps.userId);
			rememberPayload(deps.userId, payload);
			return payload;
		},
		callbacks
	});

	return () => sync.stop();
}
