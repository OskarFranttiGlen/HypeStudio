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

	it('does not reset the pending refresh on soft-decay fluctuations', () => {
		vi.useFakeTimers();
		const applyLive = vi.fn();
		const invalidate = vi.fn();
		const wired = wireSentimentMetricsRefresh({ applyLive, invalidate });

		// First spike entry schedules the retry sequence.
		wired.applyLive('active', 20);
		wired.applyLive('hyped', 90);

		// Soft-decay drops back to active, then a new sample returns to hyped.
		// The pending refresh must NOT be reset by these fluctuations.
		wired.applyLive('active', 55);
		wired.applyLive('hyped', 92);
		wired.applyLive('active', 58);
		wired.applyLive('hyped', 95);

		vi.advanceTimersByTime(3000);
		// Only the first scheduled refresh fires at 3s — no reset from fluctuations.
		expect(invalidate).toHaveBeenCalledTimes(1);

		vi.advanceTimersByTime(4000);
		expect(invalidate).toHaveBeenCalledTimes(2);

		vi.advanceTimersByTime(5000);
		expect(invalidate).toHaveBeenCalledTimes(3);

		wired.stop();
		vi.useRealTimers();
	});

	it('stop cancels pending refreshes', () => {
		vi.useFakeTimers();
		const applyLive = vi.fn();
		const invalidate = vi.fn();
		const wired = wireSentimentMetricsRefresh({ applyLive, invalidate });

		wired.applyLive('active', 20);
		wired.applyLive('hyped', 90);
		wired.stop();

		vi.advanceTimersByTime(60_000);
		expect(invalidate).not.toHaveBeenCalled();
		vi.useRealTimers();
	});
});
