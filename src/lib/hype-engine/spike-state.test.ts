import { describe, expect, it } from 'vitest';
import { isSpikeHypeState } from './spike-state';

describe('isSpikeHypeState', () => {
	it('returns true for hyped and feral', () => {
		expect(isSpikeHypeState('hyped')).toBe(true);
		expect(isSpikeHypeState('feral')).toBe(true);
	});

	it('returns false for idle and active', () => {
		expect(isSpikeHypeState('idle')).toBe(false);
		expect(isSpikeHypeState('active')).toBe(false);
	});
});
