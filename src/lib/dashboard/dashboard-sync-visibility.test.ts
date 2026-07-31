import { describe, expect, it, vi } from 'vitest';
import { refreshDashboardOnVisible } from './dashboard-sync';
import { resetDashboardShellCache } from './shell-cache';

describe('refreshDashboardOnVisible', () => {
	it('resets the shell cache and invalidates session + metrics', () => {
		const invalidate = vi.fn();
		refreshDashboardOnVisible({
			userId: 'user-1',
			invalidate,
			applyLive: vi.fn(),
			fetchImpl: vi.fn().mockResolvedValue({ ok: false, json: () => null })
		});
		expect(invalidate).toHaveBeenCalledWith('dashboard:session');
		expect(invalidate).toHaveBeenCalledWith('dashboard:metrics');
	});

	it('applies the freshly polled overlay state into the studio store', async () => {
		const applyLive = vi.fn();
		const fetchImpl = vi.fn().mockResolvedValue({
			ok: true,
			json: async () => ({ state: 'idle', score: 0, sessionId: 'session-1' })
		});
		refreshDashboardOnVisible({
			userId: 'user-1',
			invalidate: vi.fn(),
			applyLive,
			fetchImpl
		});
		await vi.waitFor(() => expect(applyLive).toHaveBeenCalledWith('idle', 0));
	});

	it('does not apply when the overlay payload is invalid', async () => {
		const applyLive = vi.fn();
		const fetchImpl = vi.fn().mockResolvedValue({
			ok: true,
			json: async () => ({ state: 'bogus', score: 1 })
		});
		refreshDashboardOnVisible({
			userId: 'user-1',
			invalidate: vi.fn(),
			applyLive,
			fetchImpl
		});
		await new Promise((r) => setTimeout(r, 10));
		expect(applyLive).not.toHaveBeenCalled();
	});

	it('swallows fetch errors without throwing', async () => {
		const fetchImpl = vi.fn().mockRejectedValue(new Error('network'));
		expect(() =>
			refreshDashboardOnVisible({
				userId: 'user-1',
				invalidate: vi.fn(),
				applyLive: vi.fn(),
				fetchImpl
			})
		).not.toThrow();
		await Promise.resolve();
	});

	it('resetDashboardShellCache is callable without error', () => {
		expect(() => resetDashboardShellCache()).not.toThrow();
	});
});
