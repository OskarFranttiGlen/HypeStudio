import { describe, expect, it, vi } from 'vitest';
import type { HypeState } from '$lib/components/dashboard/studio-config';

interface OverlaySyncArgs {
	userId: string;
	activeSessionId: string | null;
	applyLive: (state: HypeState, score: number) => void;
	onDecayChange?: (decay: {
		windowSeconds: number;
		thresholds: { t1: number; t2: number; t3: number };
	}) => void;
	onSessionChange: () => void;
}

const { wireDashboardOverlaySync, wireSentimentMetricsRefresh } = vi.hoisted(() => ({
	wireDashboardOverlaySync: vi.fn<(args: OverlaySyncArgs) => () => void>(() => () => {}),
	wireSentimentMetricsRefresh: vi.fn(() => ({ applyLive: vi.fn(), stop: vi.fn() }))
}));

vi.mock('$lib/dashboard/dashboard-overlay-sync', () => ({ wireDashboardOverlaySync }));
vi.mock('$lib/dashboard/wire-sentiment-metrics-refresh', () => ({ wireSentimentMetricsRefresh }));

import { wireDashboardLiveSync } from './wire-dashboard-live-sync';

describe('wireDashboardLiveSync', () => {
	it('wires overlay sync with sentiment-refresh-wrapped applyLive', () => {
		const applyLive = vi.fn();
		const invalidate = vi.fn();
		const sentimentApplyLive = vi.fn();
		const sentimentStop = vi.fn();
		const stopSync = vi.fn();

		wireSentimentMetricsRefresh.mockReturnValueOnce({
			applyLive: sentimentApplyLive,
			stop: sentimentStop
		});
		wireDashboardOverlaySync.mockReturnValueOnce(stopSync);

		const stop = wireDashboardLiveSync({
			userId: 'user-1',
			activeSessionId: 'sess-1',
			supabase: {} as never,
			applyLive,
			onDecayChange: () => {},
			invalidate
		});

		// Overlay sync receives the sentiment-wrapped applyLive, not the raw one.
		const overlayArg = wireDashboardOverlaySync.mock.calls[0]![0];
		expect(overlayArg.userId).toBe('user-1');
		expect(overlayArg.activeSessionId).toBe('sess-1');
		expect(overlayArg.applyLive).toBe(sentimentApplyLive);

		// onSessionChange invalidates session + metrics.
		overlayArg.onSessionChange();
		expect(invalidate).toHaveBeenCalledWith('dashboard:session');
		expect(invalidate).toHaveBeenCalledWith('dashboard:metrics');

		// stop tears down both overlay sync and sentiment refresh.
		stop();
		expect(stopSync).toHaveBeenCalledTimes(1);
		expect(sentimentStop).toHaveBeenCalledTimes(1);
	});
});
