import { describe, expect, it, vi } from 'vitest';
import type { DashboardSessionPollOptions } from './session-poll';

const { startDashboardSessionPoll, wireSentimentMetricsRefresh } = vi.hoisted(() => ({
	startDashboardSessionPoll: vi.fn<(options: DashboardSessionPollOptions) => { stop: () => void }>(
		() => ({ stop: vi.fn() })
	),
	wireSentimentMetricsRefresh: vi.fn(() => ({ applyLive: vi.fn(), stop: vi.fn() }))
}));

vi.mock('$lib/dashboard/session-poll', () => ({
	startDashboardSessionPoll,
	sessionMismatch: (current: string | null, discovered: string | null) => current !== discovered
}));
vi.mock('$lib/dashboard/wire-sentiment-metrics-refresh', () => ({ wireSentimentMetricsRefresh }));

import { wireDashboardLiveSync } from './wire-dashboard-live-sync';

describe('wireDashboardLiveSync', () => {
	it('polls the overlay API and applies every payload directly', () => {
		const applyLive = vi.fn();
		const invalidate = vi.fn();
		const sentimentApplyLive = vi.fn();
		const sentimentStop = vi.fn();
		const stopPoll = vi.fn();
		const onDecayChange = vi.fn();

		wireSentimentMetricsRefresh.mockReturnValueOnce({
			applyLive: sentimentApplyLive,
			stop: sentimentStop
		});
		startDashboardSessionPoll.mockReturnValueOnce({ stop: stopPoll });

		const stop = wireDashboardLiveSync({
			userId: 'user-1',
			activeSessionId: 'sess-1',
			applyLive,
			onDecayChange,
			invalidate
		});

		const pollOptions = startDashboardSessionPoll.mock.calls[0]![0];
		expect(pollOptions.userId).toBe('user-1');
		pollOptions.onPayload({
			state: 'feral',
			score: 200,
			sessionId: 'sess-1',
			decay: {
				windowSeconds: 30,
				thresholds: { t1: 10, t2: 50, t3: 100 }
			}
		});
		expect(sentimentApplyLive).toHaveBeenCalledWith('feral', 200);
		expect(onDecayChange).toHaveBeenCalledWith({
			windowSeconds: 30,
			thresholds: { t1: 10, t2: 50, t3: 100 }
		});

		pollOptions.onPayload({
			state: 'idle',
			score: 0,
			sessionId: null
		});
		expect(invalidate).toHaveBeenCalledWith('dashboard:session');
		expect(invalidate).toHaveBeenCalledWith('dashboard:metrics');

		stop();
		expect(stopPoll).toHaveBeenCalledTimes(1);
		expect(sentimentStop).toHaveBeenCalledTimes(1);
	});
});
