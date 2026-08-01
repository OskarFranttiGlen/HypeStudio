import { describe, expect, it } from 'vitest';
import {
	audienceSentimentBarPercents,
	audienceSentimentForState,
	audienceSentimentTrendLabel
} from './audience-sentiment';

describe('audience-sentiment', () => {
	it('maps each hype state to a distinct sentiment snapshot', () => {
		const idle = audienceSentimentForState('idle');
		const hyped = audienceSentimentForState('hyped');
		const feral = audienceSentimentForState('feral');

		expect(idle.trend).toBe('cooling');
		expect(hyped.label).toBe('Very positive');
		expect(hyped.score).toBe(78);
		expect(hyped.positive).toBeGreaterThan(hyped.neutral);
		expect(feral.score).toBeGreaterThan(hyped.score);
		expect(feral.trend).toBe('spiking');
	});

	it('keeps bar percents proportional and never zero-width', () => {
		const percents = audienceSentimentBarPercents(audienceSentimentForState('hyped'));
		expect(percents.negative).toBeGreaterThanOrEqual(8);
		expect(percents.neutral).toBeGreaterThanOrEqual(8);
		expect(percents.positive).toBeGreaterThanOrEqual(8);
	});

	it('uppercases trend labels for the card header', () => {
		expect(audienceSentimentTrendLabel('steady')).toBe('STEADY');
	});
});
