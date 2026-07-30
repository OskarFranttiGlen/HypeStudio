import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OVERLAY_FALLBACK_POLL_MS } from './realtime';
import { startOverlaySync } from './overlay-sync';
import { DEV_OVERLAY_USER_ID } from './session';

describe('overlay sync', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
	});

	it('polls on interval when no session is active', async () => {
		const fetchState = vi.fn().mockResolvedValue({
			userId: '8f429a1a-3e28-4fbb-9c12-a1b2c3d4e5f6',
			state: 'idle',
			score: 0,
			live: false,
			preview: false,
			sessionId: null
		});
		const onUpdate = vi.fn();
		const supabase = { removeChannel: vi.fn() } as never;

		const handle = startOverlaySync({
			userId: '8f429a1a-3e28-4fbb-9c12-a1b2c3d4e5f6',
			initial: {
				userId: '8f429a1a-3e28-4fbb-9c12-a1b2c3d4e5f6',
				state: 'idle',
				score: 0,
				live: false,
				preview: false,
				sessionId: null
			},
			fetchState,
			supabase,
			callbacks: { onUpdate }
		});

		await vi.advanceTimersByTimeAsync(0);
		expect(fetchState).toHaveBeenCalledTimes(1);

		await vi.advanceTimersByTimeAsync(OVERLAY_FALLBACK_POLL_MS);
		expect(fetchState).toHaveBeenCalledTimes(2);

		handle.stop();
	});

	it('re-subscribes when poll discovers a new session id', async () => {
		const sessionA = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
		const sessionB = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
		const subscribe = vi.fn((cb: (status: string) => void) => {
			cb('SUBSCRIBED');
			return () => {};
		});
		const on = vi.fn().mockReturnValue({ subscribe });
		const channel = vi.fn().mockReturnValue({ on });
		const supabase = {
			channel,
			removeChannel: vi.fn()
		} as never;

		const fetchState = vi
			.fn()
			.mockResolvedValueOnce({
				userId: '8f429a1a-3e28-4fbb-9c12-a1b2c3d4e5f6',
				state: 'active',
				score: 10,
				live: true,
				preview: false,
				sessionId: sessionB
			})
			.mockResolvedValue({
				userId: '8f429a1a-3e28-4fbb-9c12-a1b2c3d4e5f6',
				state: 'active',
				score: 10,
				live: true,
				preview: false,
				sessionId: sessionB
			});

		const onUpdate = vi.fn();
		const handle = startOverlaySync({
			userId: '8f429a1a-3e28-4fbb-9c12-a1b2c3d4e5f6',
			initial: {
				userId: '8f429a1a-3e28-4fbb-9c12-a1b2c3d4e5f6',
				state: 'idle',
				score: 0,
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

		await vi.advanceTimersByTimeAsync(OVERLAY_FALLBACK_POLL_MS);
		expect(onUpdate).toHaveBeenCalledWith('active', 10);
		expect(channel).toHaveBeenCalledWith(`hype:${sessionB}`);

		handle.stop();
	});

	it('skips supabase subscription for dev preview user', () => {
		const channel = vi.fn();
		const supabase = { channel, removeChannel: vi.fn() } as never;

		const handle = startOverlaySync({
			userId: DEV_OVERLAY_USER_ID,
			initial: {
				userId: DEV_OVERLAY_USER_ID,
				state: 'idle',
				score: 0,
				live: false,
				preview: true,
				sessionId: null
			},
			fetchState: vi.fn(),
			supabase,
			callbacks: { onUpdate: vi.fn() }
		});

		expect(channel).not.toHaveBeenCalled();
		handle.stop();
	});
});
