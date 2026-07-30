import { describe, expect, it } from 'vitest';
import {
	allHypeStatesHaveIconIds,
	hypeStateIconIds,
	iconIdForHypeState
} from './hype-state-icons';
import { HYPE_STATES } from './studio-config';

describe('hypeStateIconIds', () => {
	it('maps every hype state to a lucide icon id', () => {
		expect(allHypeStatesHaveIconIds()).toBe(true);
		expect(iconIdForHypeState('idle')).toBe('moon');
		expect(iconIdForHypeState('feral')).toBe('flame');
		for (const state of HYPE_STATES) {
			expect(hypeStateIconIds[state]).toBeTruthy();
		}
	});
});
