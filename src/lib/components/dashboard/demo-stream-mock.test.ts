import { describe, expect, it } from 'vitest';
import { createDefaultConfig, resolveHypeState } from './studio-config';
import { demoChatForState, demoScoreForState, demoStateLabel } from './demo-stream-mock';

describe('demo-stream-mock', () => {
	const levels = createDefaultConfig().levels;

	it('returns chat lines for every hype state', () => {
		for (const state of ['idle', 'active', 'hyped', 'feral'] as const) {
			const chat = demoChatForState(state);
			expect(chat.length).toBeGreaterThanOrEqual(3);
			expect(chat.every((line) => line.id.startsWith(state))).toBe(true);
		}
	});

	it('picks a score that lands in the selected state band', () => {
		for (const state of ['idle', 'active', 'hyped', 'feral'] as const) {
			expect(resolveHypeState(demoScoreForState(state, levels), levels)).toBe(state);
		}
	});

	it('labels states for UI', () => {
		expect(demoStateLabel('feral')).toBe('Wildcard');
	});
});
