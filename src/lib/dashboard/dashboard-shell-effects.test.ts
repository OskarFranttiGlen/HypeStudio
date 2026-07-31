import { describe, expect, it, vi } from 'vitest';

const { fetchDashboardShell, resetDashboardShellCache, shouldSeedHypeFromInitial } = vi.hoisted(
	() => ({
		fetchDashboardShell: vi.fn(),
		resetDashboardShellCache: vi.fn(),
		shouldSeedHypeFromInitial: vi.fn(() => true)
	})
);

vi.mock('./shell-cache', () => ({ fetchDashboardShell, resetDashboardShellCache }));
vi.mock('./live-hype', () => ({ shouldSeedHypeFromInitial }));

import { wireDashboardShellLoad, wireDashboardVisibilityRefresh } from './dashboard-shell-effects';

describe('wireDashboardShellLoad', () => {
	it('hydrates config and seeds hype on success', async () => {
		fetchDashboardShell.mockResolvedValueOnce({
			studioConfig: { petName: 'Demo' },
			messageCount: '12',
			hypeState: { state: 'active', score: 22 }
		});
		const hydrateStudioConfig = vi.fn();
		const applyLive = vi.fn();
		const setMessageCount = vi.fn();

		const stop = wireDashboardShellLoad({
			overlayUserId: 'user-1',
			activeSessionId: 'sess-1',
			studio: { sessionScore: 0, liveHypeState: null, sessionVibe: null },
			hydrateStudioConfig,
			applyLive,
			setMessageCount
		});

		await vi.waitFor(() => {
			expect(hydrateStudioConfig).toHaveBeenCalled();
		});
		expect(setMessageCount).toHaveBeenCalledWith('12');
		expect(applyLive).toHaveBeenCalledWith('active', 22);
		stop();
	});

	it('swallows shell fetch failures', async () => {
		fetchDashboardShell.mockRejectedValueOnce(new Error('offline'));
		const hydrateStudioConfig = vi.fn();

		wireDashboardShellLoad({
			overlayUserId: 'user-1',
			activeSessionId: null,
			studio: { sessionScore: 0, liveHypeState: null, sessionVibe: null },
			hydrateStudioConfig,
			applyLive: vi.fn(),
			setMessageCount: vi.fn()
		});

		await Promise.resolve();
		await Promise.resolve();
		expect(hydrateStudioConfig).not.toHaveBeenCalled();
	});
});

describe('wireDashboardVisibilityRefresh', () => {
	it('invalidates session + metrics on focus', () => {
		const invalidate = vi.fn();
		const stop = wireDashboardVisibilityRefresh(invalidate);
		window.dispatchEvent(new Event('focus'));
		expect(resetDashboardShellCache).toHaveBeenCalled();
		expect(invalidate).toHaveBeenCalledWith('dashboard:session');
		expect(invalidate).toHaveBeenCalledWith('dashboard:metrics');
		stop();
	});
});
