import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OVERLAY_SYNC_POLL_MS } from './realtime';
import { startOverlaySync } from './overlay-sync';
import { defaultOverlayPayload, DEV_OVERLAY_USER_ID } from './session';
import { SOFT_DECAY_TICK_MS } from './soft-decay';

const TEST_USER_ID = '8f429a1a-3e28-4fbb-9c12-a1b2c3d4e5f6';

function mockSupabaseSubscription() {
	const subscribe = vi.fn((cb: (status: string) => void) => {
		cb('SUBSCRIBED');
		return () => {};
	});
	const channelBuilder = { on: vi.fn(), subscribe };
	channelBuilder.on.mockReturnValue(channelBuilder);
	const channel = vi.fn().mockReturnValue(channelBuilder);
	return { channel, supabase: { channel, removeChannel: vi.fn() } as never };
}

describe('overlay sync', () => {
	beforeEach(() => {
		vi.useFakeTimers();
		vi.setSystemTime(new Date('2026-01-01T00:00:00.000Z'));
	});

	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
	});

	it('polls on interval when no session is active', async () => {
		const basePayload = defaultOverlayPayload(TEST_USER_ID);
		const fetchState = vi.fn().mockResolvedValue({
			...basePayload,
			live: false,
			preview: false,
			sessionId: null
		});
		const onUpdate = vi.fn();
		const supabase = { removeChannel: vi.fn() } as never;

		const handle = startOverlaySync({
			userId: TEST_USER_ID,
			initial: { ...basePayload, preview: false, sessionId: null },
			fetchState,
			supabase,
			callbacks: { onUpdate }
		});

		await vi.advanceTimersByTimeAsync(0);
		expect(fetchState).toHaveBeenCalledTimes(1);

		await vi.advanceTimersByTimeAsync(OVERLAY_SYNC_POLL_MS);
		expect(fetchState).toHaveBeenCalledTimes(2);

		handle.stop();
	});

	it('applies hype bar setting changes from the existing overlay poll', async () => {
		const basePayload = defaultOverlayPayload(TEST_USER_ID);
		const onPlacementChange = vi.fn();
		const fetchState = vi.fn().mockResolvedValue({
			...basePayload,
			preview: false,
			placement: { ...basePayload.placement, hypeBar: false }
		});

		const handle = startOverlaySync({
			userId: TEST_USER_ID,
			initial: { ...basePayload, preview: false },
			fetchState,
			supabase: { removeChannel: vi.fn() } as never,
			callbacks: { onUpdate: vi.fn(), onPlacementChange }
		});

		await vi.advanceTimersByTimeAsync(0);
		expect(onPlacementChange).toHaveBeenCalledWith({
			...basePayload.placement,
			hypeBar: false
		});

		handle.stop();
	});

	it('re-subscribes when poll discovers a new session id', async () => {
		const basePayload = defaultOverlayPayload(TEST_USER_ID);
		const sessionA = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
		const sessionB = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
		const { channel, supabase } = mockSupabaseSubscription();

		const livePayload = {
			...basePayload,
			state: 'active' as const,
			score: 40,
			live: true,
			preview: false,
			sessionId: sessionB,
			updatedAt: '2026-01-01T00:00:10.000Z',
			decay: {
				windowSeconds: 60,
				thresholds: { t1: 15, t2: 60, t3: 180 }
			}
		};
		const fetchState = vi.fn().mockResolvedValue(livePayload);

		const onUpdate = vi.fn();
		const handle = startOverlaySync({
			userId: TEST_USER_ID,
			initial: {
				...basePayload,
				live: false,
				preview: false,
				sessionId: sessionA
			},
			fetchState,
			supabase,
			callbacks: { onUpdate }
		});

		await vi.advanceTimersByTimeAsync(0);
		expect(channel).toHaveBeenCalledWith(`hype:${sessionA}`);

		await vi.advanceTimersByTimeAsync(OVERLAY_SYNC_POLL_MS);
		expect(onUpdate).toHaveBeenCalledWith('active', 40);
		expect(channel).toHaveBeenCalledWith(`hype:${sessionB}`);

		handle.stop();
	});

	it('fires onSessionChange when the poll discovers a new session id', async () => {
		const basePayload = defaultOverlayPayload(TEST_USER_ID);
		const sessionB = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
		const { supabase } = mockSupabaseSubscription();
		const livePayload = {
			...basePayload,
			state: 'active' as const,
			score: 40,
			live: true,
			preview: false,
			sessionId: sessionB
		};
		const fetchState = vi.fn().mockResolvedValue(livePayload);
		const onSessionChange = vi.fn();

		const handle = startOverlaySync({
			userId: TEST_USER_ID,
			initial: { ...basePayload, live: false, preview: false, sessionId: null },
			fetchState,
			supabase,
			callbacks: { onUpdate: vi.fn(), onSessionChange }
		});

		await vi.advanceTimersByTimeAsync(0);
		expect(onSessionChange).toHaveBeenCalledWith(sessionB);

		handle.stop();
	});

	it('fires onSessionChange(null) when the session ends', async () => {
		const basePayload = defaultOverlayPayload(TEST_USER_ID);
		const sessionA = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
		const { supabase } = mockSupabaseSubscription();
		const fetchState = vi.fn().mockResolvedValue({
			...basePayload,
			live: false,
			preview: false,
			sessionId: null
		});
		const onSessionChange = vi.fn();

		const handle = startOverlaySync({
			userId: TEST_USER_ID,
			initial: { ...basePayload, live: true, preview: false, sessionId: sessionA },
			fetchState,
			supabase,
			callbacks: { onUpdate: vi.fn(), onSessionChange }
		});

		await vi.advanceTimersByTimeAsync(0);
		expect(onSessionChange).toHaveBeenCalledWith(null);

		handle.stop();
	});

	it('soft-decays display score between authoritative samples', async () => {
		const basePayload = defaultOverlayPayload(TEST_USER_ID);
		const onUpdate = vi.fn();
		const supabase = { removeChannel: vi.fn() } as never;

		const handle = startOverlaySync({
			userId: TEST_USER_ID,
			initial: {
				...basePayload,
				preview: false,
				sessionId: null,
				score: 100,
				state: 'hyped',
				updatedAt: '2026-01-01T00:00:00.000Z',
				decay: {
					windowSeconds: 30,
					thresholds: { t1: 15, t2: 60, t3: 180 }
				}
			},
			// Poll failures keep the initial sample so soft-decay can run uninterrupted.
			fetchState: vi.fn().mockRejectedValue(new Error('offline')),
			supabase,
			callbacks: { onUpdate }
		});

		expect(onUpdate).toHaveBeenLastCalledWith('hyped', 100);

		await vi.advanceTimersByTimeAsync(15_000);
		const mid = onUpdate.mock.calls.at(-1);
		expect(mid?.[0]).toBe('active');
		expect(mid?.[1]).toBeCloseTo(50, 5);

		await vi.advanceTimersByTimeAsync(15_000);
		expect(onUpdate).toHaveBeenLastCalledWith('idle', 0);

		handle.stop();
		expect(SOFT_DECAY_TICK_MS).toBeGreaterThan(0);
	});

	it('keeps admin-simulate state while the API still returns it (stale updatedAt)', async () => {
		const basePayload = defaultOverlayPayload(TEST_USER_ID);
		const onUpdate = vi.fn();
		const fetchState = vi.fn().mockResolvedValue({
			...basePayload,
			preview: false,
			live: true,
			sessionId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
			state: 'active' as const,
			score: 20,
			// DB write was minutes ago — soft decay used to zero this immediately.
			updatedAt: '2026-01-01T00:00:00.000Z',
			simulatedUntil: '2026-01-01T00:10:00.000Z',
			decay: {
				windowSeconds: 30,
				thresholds: { t1: 15, t2: 60, t3: 180 }
			}
		});

		const handle = startOverlaySync({
			userId: TEST_USER_ID,
			initial: { ...basePayload, preview: false, sessionId: null, state: 'idle', score: 0 },
			fetchState,
			supabase: mockSupabaseSubscription().supabase,
			callbacks: { onUpdate }
		});

		await vi.advanceTimersByTimeAsync(0);
		expect(onUpdate).toHaveBeenLastCalledWith('active', 20);

		// Well past the 30s soft-decay window from updatedAt — must still show active.
		await vi.advanceTimersByTimeAsync(60_000);
		expect(onUpdate).toHaveBeenLastCalledWith('active', 20);

		handle.stop();
	});

	it('keeps polling while Realtime is connected', async () => {
		const sessionId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
		const basePayload = defaultOverlayPayload(TEST_USER_ID);
		const { supabase } = mockSupabaseSubscription();
		const fetchState = vi.fn().mockResolvedValue({
			...basePayload,
			live: true,
			preview: false,
			sessionId,
			state: 'feral',
			score: 200
		});

		const handle = startOverlaySync({
			userId: TEST_USER_ID,
			initial: { ...basePayload, live: true, preview: false, sessionId },
			fetchState,
			supabase,
			callbacks: { onUpdate: vi.fn() }
		});

		await vi.advanceTimersByTimeAsync(0);
		expect(fetchState).toHaveBeenCalledTimes(1);

		await vi.advanceTimersByTimeAsync(OVERLAY_SYNC_POLL_MS);
		expect(fetchState).toHaveBeenCalledTimes(2);

		handle.stop();
	});

	it('refreshes state and Realtime when the page becomes visible (OBS focus)', async () => {
		const sessionId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
		const basePayload = defaultOverlayPayload(TEST_USER_ID);
		const { channel, supabase } = mockSupabaseSubscription();
		const fetchState = vi.fn().mockResolvedValue({
			...basePayload,
			live: true,
			preview: false,
			sessionId,
			state: 'hyped',
			score: 90
		});

		const handle = startOverlaySync({
			userId: TEST_USER_ID,
			initial: { ...basePayload, live: true, preview: false, sessionId },
			fetchState,
			supabase,
			callbacks: { onUpdate: vi.fn() }
		});

		await vi.advanceTimersByTimeAsync(0);
		expect(fetchState).toHaveBeenCalledTimes(1);
		expect(channel).toHaveBeenCalledTimes(1);

		document.dispatchEvent(new Event('visibilitychange'));
		await vi.advanceTimersByTimeAsync(0);

		expect(fetchState).toHaveBeenCalledTimes(2);
		expect(channel).toHaveBeenCalledTimes(2);

		handle.stop();
	});

	it('subscribes supabase realtime for dev preview user once a session is discovered', async () => {
		const subscribe = vi.fn((cb: (status: string) => void) => {
			cb('SUBSCRIBED');
			return () => {};
		});
		const channelBuilder = { on: vi.fn(), subscribe };
		channelBuilder.on.mockReturnValue(channelBuilder);
		const channel = vi.fn().mockReturnValue(channelBuilder);
		const supabase = { channel, removeChannel: vi.fn() } as never;
		const basePayload = defaultOverlayPayload(DEV_OVERLAY_USER_ID);

		const fetchState = vi.fn().mockResolvedValue({
			...basePayload,
			preview: false,
			live: true,
			sessionId: 'dev-session-1',
			state: 'hyped' as const,
			score: 90,
			updatedAt: '2026-01-01T00:00:05.000Z'
		});

		const handle = startOverlaySync({
			userId: DEV_OVERLAY_USER_ID,
			initial: { ...basePayload, preview: true, sessionId: null },
			fetchState,
			supabase,
			callbacks: { onUpdate: vi.fn() }
		});

		await vi.advanceTimersByTimeAsync(0);
		// Poll discovered a real session → subscription started despite dev user.
		expect(channel).toHaveBeenCalledWith('hype:dev-session-1');
		handle.stop();
	});

	it('ignores preview/error fallback payloads', async () => {
		const basePayload = defaultOverlayPayload(TEST_USER_ID);
		const onUpdate = vi.fn();
		const fetchState = vi.fn().mockResolvedValue({
			...basePayload,
			preview: true,
			state: 'idle',
			score: 0
		});

		const handle = startOverlaySync({
			userId: TEST_USER_ID,
			initial: {
				...basePayload,
				preview: false,
				sessionId: null,
				state: 'hyped',
				score: 90,
				updatedAt: '2026-01-01T00:00:00.000Z'
			},
			fetchState,
			supabase: { removeChannel: vi.fn() } as never,
			callbacks: { onUpdate }
		});

		await vi.advanceTimersByTimeAsync(0);
		expect(onUpdate).toHaveBeenLastCalledWith('hyped', 90);
		handle.stop();
	});

	it('ignores stale samples with older updatedAt', async () => {
		const basePayload = defaultOverlayPayload(TEST_USER_ID);
		const onUpdate = vi.fn();
		const fetchState = vi
			.fn()
			.mockResolvedValueOnce({
				...basePayload,
				preview: false,
				live: true,
				sessionId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
				state: 'feral' as const,
				score: 200,
				updatedAt: '2026-01-01T00:00:20.000Z'
			})
			.mockResolvedValueOnce({
				...basePayload,
				preview: false,
				live: true,
				sessionId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
				state: 'idle' as const,
				score: 0,
				updatedAt: '2026-01-01T00:00:10.000Z'
			});

		const handle = startOverlaySync({
			userId: TEST_USER_ID,
			initial: { ...basePayload, preview: false, sessionId: null },
			fetchState,
			supabase: mockSupabaseSubscription().supabase,
			callbacks: { onUpdate }
		});

		await vi.advanceTimersByTimeAsync(0);
		expect(onUpdate).toHaveBeenLastCalledWith('feral', 200);

		await vi.advanceTimersByTimeAsync(OVERLAY_SYNC_POLL_MS);
		expect(onUpdate).toHaveBeenLastCalledWith('feral', 200);

		handle.stop();
	});

	it('accepts the first poll even when DB updatedAt predates mount (no initial updatedAt)', async () => {
		const basePayload = defaultOverlayPayload(TEST_USER_ID);
		const onUpdate = vi.fn();
		// DB state was written 10s before mount; initial has no updatedAt.
		const fetchState = vi.fn().mockResolvedValue({
			...basePayload,
			preview: false,
			live: true,
			sessionId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
			state: 'hyped' as const,
			score: 90,
			updatedAt: '2025-12-31T23:59:50.000Z'
		});

		const handle = startOverlaySync({
			userId: TEST_USER_ID,
			initial: { ...basePayload, preview: false, sessionId: null, updatedAt: null },
			fetchState,
			supabase: mockSupabaseSubscription().supabase,
			callbacks: { onUpdate }
		});

		await vi.advanceTimersByTimeAsync(0);
		// First poll lands despite updatedAt being older than mount time —
		// the state moves off idle, proving the sample wasn't rejected as stale.
		expect(onUpdate).toHaveBeenLastCalledWith('hyped', expect.any(Number));
		expect(onUpdate.mock.calls.at(-1)?.[1]).toBeGreaterThan(0);
		handle.stop();
	});

	it('does not apply polls that resolve after stop', async () => {
		const basePayload = defaultOverlayPayload(TEST_USER_ID);
		const onUpdate = vi.fn();
		let resolveFetch!: (value: ReturnType<typeof defaultOverlayPayload>) => void;
		const latePayload = {
			...basePayload,
			preview: false,
			state: 'feral' as const,
			score: 200,
			updatedAt: '2026-01-01T00:00:30.000Z'
		};
		const fetchState = vi.fn(
			() =>
				new Promise<ReturnType<typeof defaultOverlayPayload>>((resolve) => {
					resolveFetch = resolve;
				})
		);

		const handle = startOverlaySync({
			userId: TEST_USER_ID,
			initial: {
				...basePayload,
				preview: false,
				sessionId: null,
				state: 'idle',
				score: 0
			},
			fetchState,
			supabase: { removeChannel: vi.fn() } as never,
			callbacks: { onUpdate }
		});

		await vi.advanceTimersByTimeAsync(0);
		handle.stop();
		resolveFetch(latePayload);
		await vi.advanceTimersByTimeAsync(0);

		expect(onUpdate).not.toHaveBeenCalledWith('feral', 200);
	});

	it('notifies onDecayChange from poll payloads', async () => {
		const basePayload = defaultOverlayPayload(TEST_USER_ID);
		const onDecayChange = vi.fn();
		const nextDecay = { windowSeconds: 45, thresholds: { t1: 10, t2: 40, t3: 120 } };
		const fetchState = vi.fn().mockResolvedValue({
			...basePayload,
			preview: false,
			decay: nextDecay,
			updatedAt: '2026-01-01T00:00:05.000Z'
		});

		const handle = startOverlaySync({
			userId: TEST_USER_ID,
			initial: { ...basePayload, preview: false, sessionId: null },
			fetchState,
			supabase: { removeChannel: vi.fn() } as never,
			callbacks: { onUpdate: vi.fn(), onDecayChange }
		});

		await vi.advanceTimersByTimeAsync(0);
		expect(onDecayChange).toHaveBeenCalledWith(nextDecay);
		handle.stop();
	});

	it('force-applies preview BroadcastChannel messages but ignores non-preview', () => {
		const basePayload = defaultOverlayPayload(TEST_USER_ID);
		const onUpdate = vi.fn();
		const handlerHolder: { current: ((event: MessageEvent) => void) | null } = { current: null };

		class FakeChannel {
			onmessage: ((event: MessageEvent) => void) | null = null;
			constructor(public name: string) {
				handlerHolder.current = (event: MessageEvent) => this.onmessage?.(event);
			}
			postMessage = vi.fn();
			close = vi.fn();
		}
		vi.stubGlobal('BroadcastChannel', FakeChannel);

		const handle = startOverlaySync({
			userId: TEST_USER_ID,
			initial: { ...basePayload, preview: false, sessionId: null, score: 0, state: 'idle' },
			fetchState: vi.fn().mockResolvedValue({ ...basePayload, preview: false, sessionId: null }),
			supabase: { removeChannel: vi.fn() } as never,
			callbacks: { onUpdate }
		});

		const dispatch = handlerHolder.current!;
		// Preview broadcast → force-applied immediately.
		dispatch({
			data: { type: 'hype', userId: TEST_USER_ID, state: 'feral', score: 200, preview: true }
		} as MessageEvent);
		expect(onUpdate).toHaveBeenLastCalledWith('feral', 200);

		// Non-preview broadcast → ignored, last state retained.
		dispatch({
			data: { type: 'hype', userId: TEST_USER_ID, state: 'idle', score: 0, preview: false }
		} as MessageEvent);
		expect(onUpdate).toHaveBeenLastCalledWith('feral', 200);

		// Mismatched userId → ignored.
		dispatch({
			data: { type: 'hype', userId: 'other-user', state: 'idle', score: 0, preview: true }
		} as MessageEvent);
		expect(onUpdate).toHaveBeenLastCalledWith('feral', 200);

		handle.stop();
		vi.unstubAllGlobals();
	});
});
