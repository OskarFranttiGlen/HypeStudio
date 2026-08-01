import { describe, expect, it } from 'vitest';
import {
	HYPE_BAR_SEGMENTS,
	hypeBarColor,
	hypeBarFilledSegments,
	hypeBarPercent,
	hypeBarSegmentFills,
	hypeBarStatusText
} from './hype-bar';

const THRESHOLDS = { t1: 15, t2: 60, t3: 180 };

describe('hype bar', () => {
	it('computes percent toward the feral threshold, capped at 100', () => {
		expect(hypeBarPercent(90, THRESHOLDS)).toBe(50);
		expect(hypeBarPercent(0, THRESHOLDS)).toBe(0);
		expect(hypeBarPercent(360, THRESHOLDS)).toBe(100);
		expect(hypeBarPercent(-20, THRESHOLDS)).toBe(0);
	});

	it('handles a zero feral threshold without dividing by zero', () => {
		expect(hypeBarPercent(10, { t1: 0, t2: 0, t3: 0 })).toBe(100);
		expect(hypeBarPercent(0, { t1: 0, t2: 0, t3: 0 })).toBe(0);
	});

	it('fills segments proportionally to percent', () => {
		expect(HYPE_BAR_SEGMENTS).toBe(10);
		expect(hypeBarFilledSegments(0)).toBe(0);
		expect(hypeBarFilledSegments(50)).toBe(5);
		expect(hypeBarFilledSegments(100)).toBe(10);
		expect(hypeBarFilledSegments(4)).toBe(0);
		expect(hypeBarFilledSegments(95)).toBe(10);
	});

	it('exposes fractional segment fills for smooth bar motion', () => {
		expect(hypeBarSegmentFills(0)).toEqual(Array(10).fill(0));
		expect(hypeBarSegmentFills(50)).toEqual([1, 1, 1, 1, 1, 0, 0, 0, 0, 0]);
		const partial = hypeBarSegmentFills(11);
		expect(partial[0]).toBe(1);
		expect(partial[1]).toBeCloseTo(0.1, 5);
		expect(partial.slice(2).every((fill) => fill === 0)).toBe(true);
	});

	it('maps state to segment color and status text', () => {
		expect(hypeBarColor('idle')).toBe('#8b949e');
		expect(hypeBarColor('active')).toBe('#38bdf8');
		expect(hypeBarColor('hyped')).toBe('#53fc18');
		expect(hypeBarColor('feral')).toBe('#fbbf24');
		expect(hypeBarStatusText('feral')).toBe('WILDCARD');
		expect(hypeBarStatusText('idle')).toBe('IDLE');
	});
});
