import { describe, expect, it, vi } from 'vitest';

const { startOverlaySync, readLastHype, persistLastHype } = vi.hoisted(() => ({
	startOverlaySync: vi.fn(),
	readLastHype: vi.fn<
		() => {
			state: 'idle' | 'active' | 'hyped' | 'feral';
			score: number;
			sessionId: string | null;
			updatedAt: string | null;
			simulatedUntil: string | null;
		} | null
	>(() => null),
	persistLastHype: vi.fn()
}));

vi.mock('$lib/overlay/overlay-sync', () => ({ startOverlaySync }));
vi.mock('$lib/overlay/last-hype', () => ({ readLastHype, persistLastHype }));

import { wireDashboardOverlaySync } from './dashboard-overlay-sync';

const USER_ID = 'user-1';

describe('wireDashboardOverlaySync', () => {
	it('seeds initial from the cached last hype and starts the overlay sync engine', () => {
		readLastHype.mockReturnValueOnce({
			state: 'hyped',
			score: 90,
			sessionId: 'session-1',
			updatedAt: '2026-01-01T00:00:00.000Z',
			simulatedUntil: null
		});
		const stop = vi.fn();
		startOverlaySync.mockReturnValueOnce({ stop });
		const applyLive = vi.fn();

		const cleanup = wireDashboardOverlaySync({
			userId: USER_ID,
			activeSessionId: 'session-1',
			supabase: {} as never,
			applyLive
		});

		// Cached state seeds the sync engine's `initial` but is NOT applied to the
		// store — the first poll (or shell seed) drives the store so the dashboard
		// matches OBS from the start instead of flashing stale state.
		expect(applyLive).not.toHaveBeenCalled();
		expect(startOverlaySync).toHaveBeenCalledTimes(1);
		const arg = startOverlaySync.mock.calls[0]![0];
		expect(arg.userId).toBe(USER_ID);
		expect(arg.initial).toMatchObject({
			userId: USER_ID,
			sessionId: 'session-1',
			state: 'hyped',
			score: 90,
			live: true,
			updatedAt: '2026-01-01T00:00:00.000Z'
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

	it('persists overlay payloads from fetchState', async () => {
		readLastHype.mockReturnValueOnce(null);
		startOverlaySync.mockReturnValueOnce({ stop: vi.fn() });
		const payload = {
			userId: USER_ID,
			state: 'feral' as const,
			score: 200,
			live: true,
			preview: false,
			sessionId: 'session-2',
			updatedAt: '2026-01-01T00:01:00.000Z',
			simulatedUntil: null,
			pets: {},
			placement: {}
		};
		vi.stubGlobal(
			'fetch',
			vi.fn().mockResolvedValue({
				ok: true,
				json: async () => payload
			})
		);

		wireDashboardOverlaySync({
			userId: USER_ID,
			activeSessionId: 'session-2',
			supabase: {} as never,
			applyLive: vi.fn()
		});

		const fetched = await startOverlaySync.mock.calls[0]![0].fetchState();
		expect(fetched.state).toBe('feral');
		expect(persistLastHype).toHaveBeenCalledWith(
			USER_ID,
			expect.objectContaining({ state: 'feral', score: 200, sessionId: 'session-2' })
		);
		vi.unstubAllGlobals();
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

	it('wires onDecayChange when provided', () => {
		startOverlaySync.mockReturnValueOnce({ stop: vi.fn() });
		const onDecayChange = vi.fn();

		wireDashboardOverlaySync({
			userId: USER_ID,
			activeSessionId: null,
			supabase: {} as never,
			applyLive: vi.fn(),
			onDecayChange
		});

		const callbacks = startOverlaySync.mock.calls[0]![0].callbacks;
		const decay = { windowSeconds: 30, thresholds: { t1: 10, t2: 50, t3: 100 } };
		callbacks.onDecayChange?.(decay);
		expect(onDecayChange).toHaveBeenCalledWith(decay);
	});

	it('omits onDecayChange when not provided', () => {
		startOverlaySync.mockReturnValueOnce({ stop: vi.fn() });
		wireDashboardOverlaySync({
			userId: USER_ID,
			activeSessionId: null,
			supabase: {} as never,
			applyLive: vi.fn()
		});
		const callbacks = startOverlaySync.mock.calls[0]![0].callbacks;
		expect(callbacks.onDecayChange).toBeUndefined();
	});
});
