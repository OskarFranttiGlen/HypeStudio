import { describe, expect, it } from 'vitest';
import { suggestedActionForState } from './suggested-action';

describe('suggestedActionForState', () => {
	it('returns concrete idle coaching, not a generic “say something” tip', () => {
		const action = suggestedActionForState('idle');
		expect(action.eyebrow).toBe('Suggested action');
		expect(action.title).toMatch(/first-time chatter/i);
		expect(action.detail).toMatch(/new name|quiet/i);
	});

	it('nudges Active toward a chat debate', () => {
		const action = suggestedActionForState('active');
		expect(action.title).toMatch(/debate/i);
		expect(action.detail).toMatch(/hot take|A\/B/i);
	});

	it('keeps Hyped and Feral specific to the beat', () => {
		expect(suggestedActionForState('hyped').title).toMatch(/loudest chatter/i);
		expect(suggestedActionForState('feral').title).toMatch(/clip/i);
		expect(suggestedActionForState('feral').detail).toMatch(/exclusive|clip/i);
	});
});
