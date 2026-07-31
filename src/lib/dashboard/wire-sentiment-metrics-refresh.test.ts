import { describe, expect, it, vi } from 'vitest';
import { wireSentimentMetricsRefresh } from './wire-sentiment-metrics-refresh';

describe('wireSentimentMetricsRefresh', () => {
	it('delegates applyLive and schedules metrics refresh on spike transition', () => {
		vi.useFakeTimers();
		const applyLive = vi.fn();
		const invalidate = vi.fn();
		const wired = wireSentimentMetricsRefresh({ applyLive, invalidate });

		wired.applyLive('active', 20);
		expect(applyLive).toHaveBeenCalledWith('active', 20);
		expect(invalidate).not.toHaveBeenCalled();

		wired.applyLive('hyped', 90);
		expect(applyLive).toHaveBeenCalledWith('hyped', 90);
		vi.advanceTimersByTime(3000);
		expect(invalidate).toHaveBeenCalledWith('dashboard:metrics');

		wired.stop();
		vi.useRealTimers();
	});
});
