import { describe, expect, it } from 'vitest';
import { statTheme, toIndexSeries, toTimelineBarData } from './analytics-charts';

describe('analytics-charts', () => {
	it('maps legacy viewers stat id to messages theme', () => {
		expect(statTheme('viewers').stroke).toBe(statTheme('messages').stroke);
	});

	it('converts numeric series to indexed chart points', () => {
		expect(toIndexSeries([10, 20])).toEqual([
			{ index: 0, value: 10 },
			{ index: 1, value: 20 }
		]);
	});

	it('converts timeline rows for bar charts', () => {
		const rows = toTimelineBarData([{ minute: 10, score: 88, state: 'feral' }]);
		expect(rows[0]).toMatchObject({ minute: 10, score: 88, state: 'feral', minuteLabel: '10m' });
	});
});
