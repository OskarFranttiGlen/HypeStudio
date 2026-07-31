import { describe, expect, it, vi } from 'vitest';
import {
	isSpikeHypeState,
	scheduleSentimentMetricsRefresh,
	shouldScheduleSentimentRefresh
} from './sentiment-metrics-refresh';

describe('sentiment metrics refresh', () => {
	it('detects spike hype tiers', () => {
		expect(isSpikeHypeState('hyped')).toBe(true);
		expect(isSpikeHypeState('feral')).toBe(true);
		expect(isSpikeHypeState('active')).toBe(false);
	});

	it('schedules refresh when entering a spike tier', () => {
		expect(shouldScheduleSentimentRefresh('active', 'hyped')).toBe(true);
		expect(shouldScheduleSentimentRefresh('hyped', 'feral')).toBe(true);
	});

	it('does not schedule when staying on the same spike tier', () => {
		expect(shouldScheduleSentimentRefresh('hyped', 'hyped')).toBe(false);
		expect(shouldScheduleSentimentRefresh('feral', 'feral')).toBe(false);
	});

	it('does not schedule when leaving spike tiers', () => {
		expect(shouldScheduleSentimentRefresh('hyped', 'active')).toBe(false);
	});

	it('fires retry invalidates at 3s, 7s, 12s to cover Gemini p99', () => {
		vi.useFakeTimers();
		const invalidate = vi.fn();
		const cancel = scheduleSentimentMetricsRefresh(invalidate);

		vi.advanceTimersByTime(2999);
		expect(invalidate).not.toHaveBeenCalled();
		vi.advanceTimersByTime(1);
		expect(invalidate).toHaveBeenCalledTimes(1);

		vi.advanceTimersByTime(4000);
		expect(invalidate).toHaveBeenCalledTimes(2);

		vi.advanceTimersByTime(5000);
		expect(invalidate).toHaveBeenCalledTimes(3);

		cancel();
		vi.advanceTimersByTime(60_000);
		expect(invalidate).toHaveBeenCalledTimes(3);
		vi.useRealTimers();
	});

	it('cancel stops pending retries', () => {
		vi.useFakeTimers();
		const invalidate = vi.fn();
		const cancel = scheduleSentimentMetricsRefresh(invalidate);

		vi.advanceTimersByTime(3000);
		cancel();
		vi.advanceTimersByTime(60_000);
		expect(invalidate).toHaveBeenCalledTimes(1);
		vi.useRealTimers();
	});
});
