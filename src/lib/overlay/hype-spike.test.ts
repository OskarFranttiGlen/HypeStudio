import { describe, expect, it } from 'vitest';
import { hypeSpikeToastText, hypeStateRank, isHypeStateIncrease } from './hype-spike';

describe('hype spike', () => {
	it('ranks hype states from idle to feral', () => {
		expect(hypeStateRank('idle')).toBe(0);
		expect(hypeStateRank('active')).toBe(1);
		expect(hypeStateRank('hyped')).toBe(2);
		expect(hypeStateRank('feral')).toBe(3);
	});

	it('detects upward state transitions only', () => {
		expect(isHypeStateIncrease('idle', 'active')).toBe(true);
		expect(isHypeStateIncrease('active', 'hyped')).toBe(true);
		expect(isHypeStateIncrease('hyped', 'feral')).toBe(true);
		expect(isHypeStateIncrease('hyped', 'active')).toBe(false);
		expect(isHypeStateIncrease('feral', 'feral')).toBe(false);
		expect(isHypeStateIncrease('active', 'idle')).toBe(false);
	});

	it('returns toast copy for upward jumps', () => {
		expect(hypeSpikeToastText('idle', 'active')).toBe('HYPE SPIKE');
		expect(hypeSpikeToastText('active', 'hyped')).toBe('HYPED');
		expect(hypeSpikeToastText('hyped', 'feral')).toBe('WILDCARD');
		expect(hypeSpikeToastText('idle', 'feral')).toBe('WILDCARD');
	});

	it('returns empty text when state does not increase', () => {
		expect(hypeSpikeToastText('hyped', 'active')).toBe('');
		expect(hypeSpikeToastText('idle', 'idle')).toBe('');
	});
});
