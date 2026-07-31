import type { RealtimeChannel, SupabaseClient } from '@supabase/supabase-js';
import type { HypeState } from '$lib/components/dashboard/studio-config';
import { HYPE_STATES } from '$lib/components/dashboard/studio-config';

export const OVERLAY_RECONNECT_DELAYS_MS = [250, 500, 1000, 2000, 5000] as const;
/** Poll interval — runs even when Realtime is connected (missed events backup). */
export const OVERLAY_SYNC_POLL_MS = 2_000;
/** @deprecated use OVERLAY_SYNC_POLL_MS */
export const OVERLAY_FALLBACK_POLL_MS = OVERLAY_SYNC_POLL_MS;

export function getReconnectDelayMs(attempt: number): number {
	const index = Math.min(attempt, OVERLAY_RECONNECT_DELAYS_MS.length - 1);
	return OVERLAY_RECONNECT_DELAYS_MS[index] ?? 5000;
}

export function shouldPollOverlay(): boolean {
	return true;
}

function isHypeState(value: unknown): value is HypeState {
	return typeof value === 'string' && (HYPE_STATES as readonly string[]).includes(value);
}

export interface ParsedHypeStateChange {
	state: HypeState;
	score: number;
	updatedAtMs: number | null;
	simulatedUntil: string | null;
}

export function parseHypeStateChange(record: unknown): ParsedHypeStateChange | null {
	if (!record || typeof record !== 'object') return null;
	const row = record as Record<string, unknown>;
	if (!isHypeState(row.state)) return null;
	const score = Number(row.score);
	if (!Number.isFinite(score)) return null;
	const updatedAtMs =
		typeof row.updated_at === 'string' && row.updated_at.length > 0
			? Date.parse(row.updated_at)
			: null;
	const simulatedUntil =
		typeof row.simulated_until === 'string' && row.simulated_until.length > 0
			? row.simulated_until
			: null;
	return {
		state: row.state,
		score,
		updatedAtMs: updatedAtMs !== null && Number.isFinite(updatedAtMs) ? updatedAtMs : null,
		simulatedUntil
	};
}

export interface OverlayHypeSubscription {
	stop: () => void;
}

export interface OverlayHypeSubscriptionOptions {
	sessionId: string;
	onUpdate: (
		state: HypeState,
		score: number,
		updatedAtMs?: number | null,
		simulatedUntil?: string | null
	) => void;
	onConnectionChange: (connected: boolean) => void;
}

export function subscribeOverlayHypeStates(
	supabase: SupabaseClient,
	options: OverlayHypeSubscriptionOptions
): OverlayHypeSubscription {
	let channel: RealtimeChannel | null = null;
	let reconnectAttempt = 0;
	let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
	let stopped = false;

	const clearReconnect = (): void => {
		if (reconnectTimer !== null) {
			clearTimeout(reconnectTimer);
			reconnectTimer = null;
		}
	};

	const teardownChannel = (): void => {
		if (!channel) return;
		void supabase.removeChannel(channel);
		channel = null;
	};

	const scheduleReconnect = (): void => {
		if (stopped) return;
		clearReconnect();
		const delay = getReconnectDelayMs(reconnectAttempt);
		reconnectAttempt += 1;
		reconnectTimer = setTimeout(() => {
			reconnectTimer = null;
			if (!stopped) connect();
		}, delay);
	};

	const connect = (): void => {
		if (stopped) return;
		teardownChannel();
		options.onConnectionChange(false);

		channel = supabase
			.channel(`hype:${options.sessionId}`)
			.on(
				'postgres_changes',
				{
					event: 'INSERT',
					schema: 'public',
					table: 'hype_states',
					filter: `session_id=eq.${options.sessionId}`
				},
				(payload) => {
					const parsed = parseHypeStateChange(payload.new);
					if (parsed) {
						options.onUpdate(parsed.state, parsed.score, parsed.updatedAtMs, parsed.simulatedUntil);
					}
				}
			)
			.on(
				'postgres_changes',
				{
					event: 'UPDATE',
					schema: 'public',
					table: 'hype_states',
					filter: `session_id=eq.${options.sessionId}`
				},
				(payload) => {
					const parsed = parseHypeStateChange(payload.new);
					if (parsed) {
						options.onUpdate(parsed.state, parsed.score, parsed.updatedAtMs, parsed.simulatedUntil);
					}
				}
			)
			.subscribe((status) => {
				if (stopped) return;
				if (status === 'SUBSCRIBED') {
					reconnectAttempt = 0;
					options.onConnectionChange(true);
					return;
				}
				if (status === 'CLOSED' || status === 'CHANNEL_ERROR') {
					console.warn('[overlay] realtime disconnected', status);
					options.onConnectionChange(false);
					scheduleReconnect();
				}
			});
	};

	connect();

	return {
		stop: () => {
			stopped = true;
			clearReconnect();
			teardownChannel();
			options.onConnectionChange(false);
		}
	};
}
