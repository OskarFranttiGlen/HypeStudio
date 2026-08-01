import { describe, expect, it } from 'vitest';
import {
	normalizeBars,
	sparkAreaPath,
	sparkCurvePath,
	sparkSmoothAreaPath,
	sparklineCoords,
	sparklinePoints
} from './chart-paths';

describe('sparklinePoints', () => {
	it('maps values into viewBox coordinates', () => {
		const points = sparklinePoints([0, 50, 100], 100, 40, 0);
		expect(points).toBe('0.0,40.0 50.0,20.0 100.0,0.0');
	});

	it('handles flat series without NaN', () => {
		expect(sparklinePoints([5, 5, 5])).not.toContain('NaN');
	});
});

describe('sparklineCoords', () => {
	it('returns x/y/value for hit targets', () => {
		const coords = sparklineCoords([0, 100], 100, 40, 0);
		expect(coords).toHaveLength(2);
		expect(coords[0]).toMatchObject({ index: 0, value: 0, x: 0, y: 40 });
		expect(coords[1]).toMatchObject({ index: 1, value: 100, x: 100, y: 0 });
	});
});

describe('sparkAreaPath', () => {
	it('closes path to baseline', () => {
		const pts = sparklinePoints([10, 20], 100, 40, 0);
		const path = sparkAreaPath(pts, 100, 40);
		expect(path.startsWith('M ')).toBe(true);
		expect(path.endsWith(' Z')).toBe(true);
	});
});

describe('sparkCurvePath', () => {
	it('uses cubic curves for 3+ points instead of sharp polylines', () => {
		const coords = sparklineCoords([0, 100, 0, 80], 100, 40, 0);
		const path = sparkCurvePath(coords);
		expect(path.startsWith('M ')).toBe(true);
		expect(path).toContain(' C ');
		expect(path).not.toContain(' L ');
	});

	it('falls back to a line for two points', () => {
		const coords = sparklineCoords([0, 100], 100, 40, 0);
		expect(sparkCurvePath(coords)).toMatch(/^M .+ L /);
	});
});

describe('sparkSmoothAreaPath', () => {
	it('closes a curved stroke to the baseline', () => {
		const coords = sparklineCoords([10, 40, 20], 100, 40, 0);
		const path = sparkSmoothAreaPath(coords, 100, 40);
		expect(path).toContain(' C ');
		expect(path.endsWith(' Z')).toBe(true);
	});
});

describe('normalizeBars', () => {
	it('scales bar heights to maxHeight', () => {
		const bars = normalizeBars(
			[
				{ label: 'a', value: 50 },
				{ label: 'b', value: 100 }
			],
			40
		);
		expect(bars[1]?.height).toBe(40);
		expect(bars[0]?.height).toBe(20);
	});
});
