import { describe, expect, it } from 'vitest';
import { hypeStateForVideoTime, WILDCARD_LIGHT_CUES } from './wildcard-light-cues';

describe('hypeStateForVideoTime', () => {
	it('stays idle until the first light flash', () => {
		expect(hypeStateForVideoTime(0)).toBe('idle');
		expect(hypeStateForVideoTime(4.1)).toBe('idle');
	});

	it('jumps idle → feral with no intermediate states', () => {
		expect(hypeStateForVideoTime(4.2)).toBe('feral');
		expect(hypeStateForVideoTime(6)).toBe('feral');
		expect(hypeStateForVideoTime(8.5)).toBe('feral');
		expect(WILDCARD_LIGHT_CUES.every((cue) => cue.state === 'idle' || cue.state === 'feral')).toBe(
			true
		);
	});

	it('returns to idle after the lights calm down', () => {
		expect(hypeStateForVideoTime(8.7)).toBe('idle');
		expect(hypeStateForVideoTime(9.5)).toBe('idle');
	});
});
