import type { SupabaseClient } from '@supabase/supabase-js';
import type { ChatSentiment, HypeState } from '$lib/components/dashboard/studio-config';
import {
	parseHypeStateChange,
	subscribeOverlayHypeStates,
	type OverlayHypeSubscription
} from '$lib/overlay/realtime';

export interface HypePayload {
	score: number;
	state: HypeState;
}

export interface LiveHypeStore {
	sessionScore: number;
	sessionVibe: ChatSentiment | null;
	liveHypeState: HypeState | null;
}

export function applyHypePayload(store: LiveHypeStore, payload: HypePayload): void {
	store.sessionScore = Math.max(0, payload.score);
	store.liveHypeState = payload.state;
	store.sessionVibe = null;
}

export function clearLiveHype(store: LiveHypeStore): void {
	store.liveHypeState = null;
}

export function clearLiveHypeSession(store: LiveHypeStore): void {
	store.sessionScore = 0;
	store.liveHypeState = null;
	store.sessionVibe = null;
}

export function parseInitialHypeState(
	row: { state: string; score: number } | null | undefined
): HypePayload | null {
	if (!row) return null;
	return parseHypeStateChange(row);
}

/** Seed from SSR only when poll/Realtime have not already written a live value. */
export function shouldSeedHypeFromInitial(store: LiveHypeStore): boolean {
	return store.liveHypeState === null && store.sessionScore === 0;
}

export interface DashboardHypeSubscriptionOptions {
	sessionId: string;
	onUpdate: (payload: HypePayload) => void;
	onConnectionChange?: (connected: boolean) => void;
}

export function subscribeDashboardHypeStates(
	supabase: SupabaseClient,
	options: DashboardHypeSubscriptionOptions
): OverlayHypeSubscription {
	return subscribeOverlayHypeStates(supabase, {
		sessionId: options.sessionId,
		onUpdate: (state, score) => options.onUpdate({ state, score }),
		onConnectionChange: options.onConnectionChange ?? (() => {})
	});
}

export interface DashboardHypeSyncOptions {
	supabase: SupabaseClient;
	sessionId: string;
	initial: HypePayload | null;
	store: LiveHypeStore;
	onConnectionChange?: (connected: boolean) => void;
}

export function startDashboardHypeSync(options: DashboardHypeSyncOptions): OverlayHypeSubscription {
	if (options.initial && shouldSeedHypeFromInitial(options.store)) {
		applyHypePayload(options.store, options.initial);
	}

	const subscriptionOptions: DashboardHypeSubscriptionOptions = {
		sessionId: options.sessionId,
		onUpdate: (payload) => applyHypePayload(options.store, payload)
	};
	if (options.onConnectionChange) {
		subscriptionOptions.onConnectionChange = options.onConnectionChange;
	}

	return subscribeDashboardHypeStates(options.supabase, subscriptionOptions);
}
