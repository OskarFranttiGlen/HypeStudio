import { describe, expect, it } from 'vitest';
import { DEFAULT_THRESHOLDS } from './score';
import { scoreForHypeState } from './score-for-state';

describe('scoreForHypeState', () => {
	it('uses default thresholds', () => {
		expect(scoreForHypeState('feral')).toBe(DEFAULT_THRESHOLDS.t3 + 20);
		expect(scoreForHypeState('idle')).toBe(0);
	});

	it('respects custom feral threshold', () => {
		const thresholds = { t1: 10, t2: 40, t3: 240 };
		expect(scoreForHypeState('feral', thresholds)).toBe(260);
	});
});
