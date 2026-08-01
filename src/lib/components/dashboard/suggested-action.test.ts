import { describe, expect, it } from 'vitest';
import { suggestedActionForState } from './suggested-action';

describe('suggestedActionForState', () => {
	it('returns a quiet-room prompt for idle', () => {
		const action = suggestedActionForState('idle');
		expect(action.eyebrow).toBe('Suggested action');
		expect(action.title).toMatch(/chat prompt/i);
		expect(action.detail.length).toBeGreaterThan(10);
	});

	it('escalates the ask as hype climbs to feral', () => {
		expect(suggestedActionForState('active').title).toMatch(/call out/i);
		expect(suggestedActionForState('hyped').title).toMatch(/micro-goal/i);
		expect(suggestedActionForState('feral').title).toMatch(/clip/i);
	});
});
