import { describe, expect, it } from 'vitest';
import { formatMinuteLabel, hypeStateColor, toHypeScoreChartData } from './hype-score-chart';

describe('hype-score-chart', () => {
	it('formats minute labels for sub-hour and hour buckets', () => {
		expect(formatMinuteLabel(5)).toBe('5m');
		expect(formatMinuteLabel(65)).toBe('1:05');
	});

	it('maps timeline points with state colors', () => {
		const data = toHypeScoreChartData([
			{ minute: 0, score: 12, state: 'idle' },
			{ minute: 10, score: 88, state: 'feral' }
		]);

		expect(data).toEqual([
			{ minute: 0, score: 12, state: 'idle', minuteLabel: '0m' },
			{ minute: 10, score: 88, state: 'feral', minuteLabel: '10m' }
		]);
		expect(hypeStateColor('feral')).toBe('#fbbf24');
	});
});
