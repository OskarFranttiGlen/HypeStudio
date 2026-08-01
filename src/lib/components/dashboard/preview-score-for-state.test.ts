import { afterEach, describe, expect, it, vi } from 'vitest';
import { createDefaultConfig, resolveHypeState } from './studio-config';
import {
	maxPreviewScore,
	previewScoreForState,
	scoreAtWobblePhase,
	scoreBandForState,
	startScoreWobble,
	wobbleBandForState
} from './preview-score-for-state';

describe('previewScoreForState', () => {
	const levels = createDefaultConfig().levels;

	it('returns a score inside each selected state band', () => {
		for (const state of ['idle', 'active', 'hyped', 'feral'] as const) {
			const score = previewScoreForState(state, levels);
			expect(resolveHypeState(score, levels)).toBe(state);
		}
	});

	it('exposes inclusive bands that stay inside each hype state', () => {
		const active = scoreBandForState('active', levels);
		expect(active.min).toBe(levels.active.minScore);
		expect(active.max).toBe(levels.hyped.minScore - 1);
		expect(resolveHypeState(active.min, levels)).toBe('active');
		expect(resolveHypeState(active.max, levels)).toBe('active');

		const feral = scoreBandForState('feral', levels);
		expect(feral.min).toBe(levels.feral.minScore);
		expect(feral.max).toBeGreaterThan(feral.min);
		expect(resolveHypeState(feral.max, levels)).toBe('feral');
	});

	it('keeps wobble bands tight near each state floor', () => {
		const hypedFull = scoreBandForState('hyped', levels);
		const hypedWobble = wobbleBandForState('hyped', levels);
		expect(hypedWobble.min).toBe(hypedFull.min);
		expect(hypedWobble.max - hypedWobble.min).toBeLessThanOrEqual(14);
		expect(hypedWobble.max).toBeLessThan(hypedFull.max);
		expect(resolveHypeState(hypedWobble.max, levels)).toBe('hyped');

		const activeWobble = wobbleBandForState('active', levels);
		expect(activeWobble.max - activeWobble.min).toBeLessThanOrEqual(14);
		expect(resolveHypeState(activeWobble.min, levels)).toBe('active');
		expect(resolveHypeState(activeWobble.max, levels)).toBe('active');
	});

	it('wobble phase moves between band min and max', () => {
		const band = wobbleBandForState('active', levels);
		expect(scoreAtWobblePhase(band, 0)).toBe(band.min);
		expect(scoreAtWobblePhase(band, 0.25)).toBe(band.max);
		expect(scoreAtWobblePhase(band, 0.5)).toBe(band.min);
	});

	it('caps the scrubber max above feral band and current score', () => {
		const feralMax = scoreBandForState('feral', levels).max;
		expect(maxPreviewScore(levels, 10)).toBeGreaterThanOrEqual(feralMax);
		expect(maxPreviewScore(levels, 500)).toBe(500);
	});

	it('ticks scores that vary inside the tight wobble band', () => {
		vi.useFakeTimers();
		const band = wobbleBandForState('hyped', levels);
		const scores: number[] = [];
		let clock = 0;
		const wobble = startScoreWobble(band, (score) => scores.push(score), {
			periodMs: 1000,
			tickMs: 250,
			now: () => clock
		});

		clock = 250;
		vi.advanceTimersByTime(250);
		clock = 500;
		vi.advanceTimersByTime(250);
		wobble.stop();

		expect(scores.length).toBeGreaterThanOrEqual(3);
		expect(new Set(scores).size).toBeGreaterThan(1);
		for (const score of scores) {
			expect(score).toBeGreaterThanOrEqual(band.min);
			expect(score).toBeLessThanOrEqual(band.max);
			expect(resolveHypeState(score, levels)).toBe('hyped');
		}
	});
});

afterEach(() => {
	vi.useRealTimers();
});
