import { describe, expect, it } from 'vitest';
import { createDefaultConfig, resolveHypeState } from './studio-config';
import { maxPreviewScore, previewScoreForState } from './preview-score-for-state';

describe('previewScoreForState', () => {
	const levels = createDefaultConfig().levels;

	it('returns a score inside each selected state band', () => {
		for (const state of ['idle', 'active', 'hyped', 'feral'] as const) {
			const score = previewScoreForState(state, levels);
			expect(resolveHypeState(score, levels)).toBe(state);
		}
	});

	it('caps the scrubber max above feral and current score', () => {
		expect(maxPreviewScore(levels, 10)).toBeGreaterThanOrEqual(levels.feral.minScore);
		expect(maxPreviewScore(levels, 500)).toBe(500);
	});
});
