import { describe, expect, it } from 'vitest';
import { hypePulseMetricsForState } from './hype-pulse-metrics';

describe('hype-pulse-metrics', () => {
	it('exposes only hype-engine-relevant metrics', () => {
		const ids = hypePulseMetricsForState('hyped').map((m) => m.id);
		expect(ids).toEqual(['chatVelocity', 'reactionDensity', 'giftedSubs', 'raids']);
		expect(ids).not.toContain('newFollowers');
	});

	it('scales values up as hype state intensifies', () => {
		const idle = hypePulseMetricsForState('idle');
		const feral = hypePulseMetricsForState('feral');

		const idleChat = Number(idle.find((m) => m.id === 'chatVelocity')?.value);
		const feralChat = Number(feral.find((m) => m.id === 'chatVelocity')?.value);
		expect(feralChat).toBeGreaterThan(idleChat);

		const idleGifted = Number(idle.find((m) => m.id === 'giftedSubs')?.value);
		const feralGifted = Number(feral.find((m) => m.id === 'giftedSubs')?.value);
		expect(feralGifted).toBeGreaterThan(idleGifted);
	});

	it('matches the hyped design snapshot for chat velocity and reaction density', () => {
		const metrics = hypePulseMetricsForState('hyped');
		expect(metrics.find((m) => m.id === 'chatVelocity')).toMatchObject({
			value: '14',
			unit: 'msg / 10s'
		});
		expect(metrics.find((m) => m.id === 'reactionDensity')).toMatchObject({
			value: '1.0',
			unit: '× baseline'
		});
	});

	it('keeps fill percentages within 0–100', () => {
		for (const state of ['idle', 'active', 'hyped', 'feral'] as const) {
			for (const metric of hypePulseMetricsForState(state)) {
				expect(metric.fillPct).toBeGreaterThanOrEqual(0);
				expect(metric.fillPct).toBeLessThanOrEqual(100);
			}
		}
	});
});
