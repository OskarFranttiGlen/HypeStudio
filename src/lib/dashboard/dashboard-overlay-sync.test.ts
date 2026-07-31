import { describe, expect, it, vi } from 'vitest';

const { startOverlaySync, readLastHype } = vi.hoisted(() => ({
	startOverlaySync: vi.fn(),
	readLastHype: vi.fn<
		() => {
			state: 'idle' | 'active' | 'hyped' | 'feral';
			score: number;
			sessionId: string | null;
		} | null
	>(() => null)
}));

vi.mock('$lib/overlay/overlay-sync', () => ({ startOverlaySync }));
vi.mock('./session-poll', () => ({ readLastHype }));

import { wireDashboardOverlaySync } from './dashboard-overlay-sync';

const USER_ID = 'user-1';

describe('wireDashboardOverlaySync', () => {
	it('seeds initial from the cached last hype and starts the overlay sync engine', () => {
		readLastHype.mockReturnValueOnce({ state: 'hyped', score: 90, sessionId: 'session-1' });
		const stop = vi.fn();
		startOverlaySync.mockReturnValueOnce({ stop });
		const applyLive = vi.fn();

		const cleanup = wireDashboardOverlaySync({
			userId: USER_ID,
			activeSessionId: 'session-1',
			supabase: {} as never,
			applyLive
		});

		expect(startOverlaySync).toHaveBeenCalledTimes(1);
		const arg = startOverlaySync.mock.calls[0]![0];
		expect(arg.userId).toBe(USER_ID);
		expect(arg.initial).toMatchObject({
			userId: USER_ID,
			sessionId: 'session-1',
			state: 'hyped',
			score: 90,
			live: true
		});

		cleanup();
		expect(stop).toHaveBeenCalledTimes(1);
	});

	it('falls back to idle/0 when no cached hype exists', () => {
		readLastHype.mockReturnValueOnce(null);
		startOverlaySync.mockReturnValueOnce({ stop: vi.fn() });

		wireDashboardOverlaySync({
			userId: USER_ID,
			activeSessionId: null,
			supabase: {} as never,
			applyLive: vi.fn()
		});

		const arg = startOverlaySync.mock.calls[0]![0];
		expect(arg.initial).toMatchObject({ state: 'idle', score: 0, live: false, sessionId: null });
	});

	it('wires onUpdate to applyLive and onSessionChange when provided', () => {
		startOverlaySync.mockReturnValueOnce({ stop: vi.fn() });
		const applyLive = vi.fn();
		const onSessionChange = vi.fn();

		wireDashboardOverlaySync({
			userId: USER_ID,
			activeSessionId: null,
			supabase: {} as never,
			applyLive,
			onSessionChange
		});

		const callbacks = startOverlaySync.mock.calls[0]![0].callbacks;
		callbacks.onUpdate('feral', 200);
		expect(applyLive).toHaveBeenCalledWith('feral', 200);
		callbacks.onSessionChange('session-2');
		expect(onSessionChange).toHaveBeenCalledWith('session-2');
	});

	it('omits onSessionChange when not provided', () => {
		startOverlaySync.mockReturnValueOnce({ stop: vi.fn() });
		wireDashboardOverlaySync({
			userId: USER_ID,
			activeSessionId: null,
			supabase: {} as never,
			applyLive: vi.fn()
		});
		const callbacks = startOverlaySync.mock.calls[0]![0].callbacks;
		expect(callbacks.onSessionChange).toBeUndefined();
	});
});
