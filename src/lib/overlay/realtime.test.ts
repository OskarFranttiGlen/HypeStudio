import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	getReconnectDelayMs,
	OVERLAY_RECONNECT_DELAYS_MS,
	OVERLAY_SYNC_POLL_MS,
	parseHypeStateChange,
	shouldPollOverlay,
	subscribeOverlayHypeStates
} from './realtime';
import type { SupabaseClient } from '@supabase/supabase-js';

type RealtimeCallback = (payload: { new: unknown }) => void;

function mockRealtimeChannel() {
	const handlers: Record<string, RealtimeCallback> = {};
	let statusCb: ((status: string) => void) | null = null;

	const channelBuilder = {
		on: vi.fn((_event: string, opts: { event?: string } | unknown, cb: RealtimeCallback) => {
			const key = (opts as { event?: string })?.event ?? _event;
			handlers[key] = cb;
			return channelBuilder;
		}),
		subscribe: vi.fn((cb: (status: string) => void) => {
			statusCb = cb;
			return () => {};
		})
	};
	const channel = vi.fn().mockReturnValue(channelBuilder);
	const removeChannel = vi.fn();
	const supabase = { channel, removeChannel } as unknown as SupabaseClient;

	return { supabase, handlers, getStatusCb: () => statusCb, channelBuilder };
}

describe('overlay realtime', () => {
	it('parses valid hype_states postgres_changes payload', () => {
		expect(
			parseHypeStateChange({
				state: 'hyped',
				score: 42,
				updated_at: '2026-01-01T00:00:00.000Z'
			})
		).toEqual({
			state: 'hyped',
			score: 42,
			updatedAtMs: Date.parse('2026-01-01T00:00:00.000Z'),
			simulatedUntil: null
		});
	});

	it('coerces numeric score strings', () => {
		expect(parseHypeStateChange({ state: 'active', score: '12.5' })).toEqual({
			state: 'active',
			score: 12.5,
			updatedAtMs: null,
			simulatedUntil: null
		});
	});

	it('rejects invalid hype state rows', () => {
		expect(parseHypeStateChange(null)).toBeNull();
		expect(parseHypeStateChange({ state: 'bogus', score: 1 })).toBeNull();
		expect(parseHypeStateChange({ state: 'idle' })).toBeNull();
	});

	it('uses exponential backoff capped at 5s', () => {
		expect(OVERLAY_RECONNECT_DELAYS_MS).toEqual([250, 500, 1000, 2000, 5000]);
		expect(getReconnectDelayMs(0)).toBe(250);
		expect(getReconnectDelayMs(1)).toBe(500);
		expect(getReconnectDelayMs(4)).toBe(5000);
		expect(getReconnectDelayMs(99)).toBe(5000);
	});

	it('polls when disconnected or awaiting session', () => {
		expect(OVERLAY_SYNC_POLL_MS).toBe(5_000);
		expect(shouldPollOverlay()).toBe(true);
	});
});

describe('subscribeOverlayHypeStates', () => {
	beforeEach(() => {
		vi.useFakeTimers();
		vi.setSystemTime(new Date('2026-01-01T00:00:00.000Z'));
	});
	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
	});

	it('forwards INSERT and UPDATE payloads to onUpdate', () => {
		const onUpdate = vi.fn();
		const onConnectionChange = vi.fn();
		const { supabase, handlers, getStatusCb } = mockRealtimeChannel();

		const sub = subscribeOverlayHypeStates(supabase, {
			sessionId: 'sess-1',
			onUpdate,
			onConnectionChange
		});

		getStatusCb()?.('SUBSCRIBED');
		expect(onConnectionChange).toHaveBeenLastCalledWith(true);

		handlers['INSERT']?.({ new: { state: 'active', score: 30 } });
		expect(onUpdate).toHaveBeenLastCalledWith('active', 30, null, null);

		handlers['UPDATE']?.({
			new: { state: 'feral', score: 250, updated_at: '2026-01-01T00:00:05.000Z' }
		});
		expect(onUpdate).toHaveBeenLastCalledWith(
			'feral',
			250,
			Date.parse('2026-01-01T00:00:05.000Z'),
			null
		);

		sub.stop();
	});

	it('drops malformed payloads silently', () => {
		const onUpdate = vi.fn();
		const { supabase, handlers, getStatusCb } = mockRealtimeChannel();

		const sub = subscribeOverlayHypeStates(supabase, {
			sessionId: 'sess-2',
			onUpdate,
			onConnectionChange: vi.fn()
		});

		getStatusCb()?.('SUBSCRIBED');
		handlers['INSERT']?.({ new: { state: 'bogus', score: 1 } });
		handlers['UPDATE']?.({ new: null });
		expect(onUpdate).not.toHaveBeenCalled();

		sub.stop();
	});

	it('reconnects with backoff on CLOSED then resubscribes', () => {
		const onUpdate = vi.fn();
		const onConnectionChange = vi.fn();
		const { supabase, getStatusCb } = mockRealtimeChannel();

		const sub = subscribeOverlayHypeStates(supabase, {
			sessionId: 'sess-3',
			onUpdate,
			onConnectionChange
		});

		getStatusCb()?.('SUBSCRIBED');
		expect(onConnectionChange).toHaveBeenLastCalledWith(true);

		getStatusCb()?.('CLOSED');
		expect(onConnectionChange).toHaveBeenLastCalledWith(false);

		vi.advanceTimersByTime(getReconnectDelayMs(0));
		// Reconnect triggers a fresh subscribe; fire SUBSCRIBED on the latest callback.
		getStatusCb()?.('SUBSCRIBED');
		expect(onConnectionChange).toHaveBeenLastCalledWith(true);

		sub.stop();
	});

	it('schedules reconnect on CHANNEL_ERROR', () => {
		const { supabase, getStatusCb } = mockRealtimeChannel();
		const sub = subscribeOverlayHypeStates(supabase, {
			sessionId: 'sess-4',
			onUpdate: vi.fn(),
			onConnectionChange: vi.fn()
		});

		getStatusCb()?.('CHANNEL_ERROR');
		// No throw, and a reconnect timer is pending.
		expect(() => vi.advanceTimersByTime(getReconnectDelayMs(0))).not.toThrow();

		sub.stop();
	});

	it('stops reconnecting after stop() even if a timer was pending', () => {
		const { supabase, getStatusCb, channelBuilder } = mockRealtimeChannel();
		const onConnectionChange = vi.fn();

		const sub = subscribeOverlayHypeStates(supabase, {
			sessionId: 'sess-5',
			onUpdate: vi.fn(),
			onConnectionChange
		});

		getStatusCb()?.('CLOSED');
		sub.stop();
		// Flushing the pending reconnect must not call connect()/subscribe again.
		vi.advanceTimersByTime(getReconnectDelayMs(0) + 10_000);
		expect(channelBuilder.subscribe).toHaveBeenCalledTimes(1);
		expect(onConnectionChange).toHaveBeenLastCalledWith(false);
	});

	it('ignores status callbacks received after stop()', () => {
		const { supabase, getStatusCb } = mockRealtimeChannel();
		const onConnectionChange = vi.fn();

		const sub = subscribeOverlayHypeStates(supabase, {
			sessionId: 'sess-6',
			onUpdate: vi.fn(),
			onConnectionChange
		});

		sub.stop();
		// A late SUBSCRIBED from the torn-down channel must not flip connection state.
		getStatusCb()?.('SUBSCRIBED');
		expect(onConnectionChange).toHaveBeenLastCalledWith(false);
	});
});
