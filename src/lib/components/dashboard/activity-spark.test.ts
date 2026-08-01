import { describe, expect, it } from 'vitest';
import {
	ACTIVITY_SPARK_POINTS,
	activityAxisLabels,
	activityGradientStops,
	appendActivitySample,
	formatActivityAgeLabel,
	nextActivitySeries,
	seedActivitySeries,
	smoothActivityScores
} from './activity-spark';
import { createDefaultConfig } from './studio-config';

const NOW = 1_000_000;

describe('seedActivitySeries', () => {
	it('fills timed points with clamped score', () => {
		const seeded = seedActivitySeries(12, NOW, 4, 100);
		expect(seeded).toEqual([
			{ score: 12, atMs: NOW - 300 },
			{ score: 12, atMs: NOW - 200 },
			{ score: 12, atMs: NOW - 100 },
			{ score: 12, atMs: NOW }
		]);
		expect(seedActivitySeries(-3, NOW, 2, 100).every((s) => s.score === 0)).toBe(true);
	});
});

describe('appendActivitySample', () => {
	it('appends and trims to maxPoints when interval elapsed', () => {
		const base = [
			{ score: 1, atMs: NOW - 200 },
			{ score: 2, atMs: NOW - 100 },
			{ score: 3, atMs: NOW }
		];
		const trimmed = appendActivitySample(base, 9, NOW + 400, 3, 320);
		expect(trimmed).toEqual([
			{ score: 2, atMs: NOW - 100 },
			{ score: 3, atMs: NOW },
			{ score: 9, atMs: NOW + 400 }
		]);
	});

	it('updates latest point instead of appending inside min interval', () => {
		const base = [{ score: 1, atMs: NOW }];
		const throttled = appendActivitySample(base, 40, NOW + 100, 36, 320);
		expect(throttled).toEqual([{ score: 40, atMs: NOW }]);
	});
});

describe('nextActivitySeries', () => {
	it('seeds when empty then appends on later scores', () => {
		const levels = createDefaultConfig().levels;
		const seeded = nextActivitySeries([], 0, NOW, {
			maxPoints: 4,
			minIntervalMs: 100,
			levels
		});
		expect(seeded).toHaveLength(4);
		expect(seeded.every((v) => v.score === 0)).toBe(true);

		const next = nextActivitySeries(seeded, 5, NOW + 100, {
			maxPoints: 4,
			minIntervalMs: 100,
			levels
		});
		expect(next.map((s) => s.score)).toEqual([0, 0, 0, 5]);
		expect(ACTIVITY_SPARK_POINTS).toBeGreaterThan(2);
	});

	it('paints a visible score trail when hype state jumps (idle → feral)', () => {
		const levels = createDefaultConfig().levels;
		const seeded = seedActivitySeries(0, NOW, 8, 100);
		const next = nextActivitySeries(seeded, levels.feral.minScore, NOW + 50, {
			maxPoints: 24,
			minIntervalMs: 320,
			levels
		});

		expect(next.at(-1)?.score).toBe(levels.feral.minScore);
		expect(next.length).toBeGreaterThan(seeded.length);
		const scores = next.map((s) => s.score);
		expect(scores.some((score) => score > 0 && score < levels.feral.minScore)).toBe(true);

		const stops = activityGradientStops(next, levels);
		const colors = new Set(stops.map((stop) => stop.color));
		expect(colors.size).toBeGreaterThanOrEqual(2);
		expect(colors.has('#8b949e')).toBe(true);
		expect(colors.has('#fbbf24')).toBe(true);
	});
});

describe('formatActivityAgeLabel', () => {
	it('formats relative ages for the time axis', () => {
		expect(formatActivityAgeLabel(0)).toBe('now');
		expect(formatActivityAgeLabel(12_000)).toBe('−12s');
		expect(formatActivityAgeLabel(120_000)).toBe('−2m');
	});
});

describe('activityAxisLabels', () => {
	it('returns start / mid / end time ticks', () => {
		const samples = seedActivitySeries(10, NOW, 5, 1_000);
		const labels = activityAxisLabels(samples, NOW);
		expect(labels).toHaveLength(3);
		expect(labels[0]?.label).toBe('−4s');
		expect(labels[2]?.label).toBe('now');
		expect(labels[0]?.xPct).toBe(0);
		expect(labels[2]?.xPct).toBe(100);
	});
});

describe('activityGradientStops', () => {
	it('maps sample scores to hype-state colors along time', () => {
		const levels = createDefaultConfig().levels;
		const samples = [
			{ score: 0, atMs: NOW - 200 },
			{ score: 20, atMs: NOW - 100 },
			{ score: 90, atMs: NOW }
		];
		const stops = activityGradientStops(samples, levels);
		expect(stops.length).toBeGreaterThanOrEqual(2);
		expect(stops[0]?.color).toBe('#8b949e');
		expect(stops.at(-1)?.color).toBe('#53fc18');
	});
});

describe('smoothActivityScores', () => {
	it('damps sharp spikes so the sparkline reads less peaky', () => {
		const jagged = [0, 100, 0, 100, 0];
		const smooth = smoothActivityScores(jagged, 0.16);
		expect(smooth).toHaveLength(jagged.length);
		expect(smooth[0]).toBe(0);
		expect(Math.max(...smooth)).toBeLessThan(100);
		expect(smooth[2]).toBeGreaterThan(0);
	});

	it('keeps flat series flat', () => {
		expect(smoothActivityScores([12, 12, 12])).toEqual([12, 12, 12]);
	});
});
