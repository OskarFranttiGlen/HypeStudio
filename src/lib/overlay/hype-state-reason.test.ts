import { describe, expect, it } from 'vitest';
import { hypeStateReason } from './hype-state-reason';

const THRESHOLDS = { t1: 15, t2: 60, t3: 180 };

describe('hypeStateReason', () => {
	it('maps each state to short OBS-readable copy', () => {
		expect(hypeStateReason('idle', 0, THRESHOLDS)).toBe('warming up');
		expect(hypeStateReason('active', 20, THRESHOLDS)).toBe('chat heating up');
		expect(hypeStateReason('hyped', 90, THRESHOLDS)).toBe('peak energy');
		expect(hypeStateReason('feral', 250, THRESHOLDS)).toBe('feral mode');
	});

	it('nudges copy when score is near the next tier', () => {
		expect(hypeStateReason('active', 58, THRESHOLDS)).toBe('almost hyped');
		expect(hypeStateReason('hyped', 175, THRESHOLDS)).toBe('pushing feral');
	});
});
