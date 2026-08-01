import { describe, expect, it } from 'vitest';
import { suggestedActionForState } from './suggested-action';

describe('suggestedActionForState', () => {
	it('returns insight + three icon actions for idle, led by first-time chatter', () => {
		const action = suggestedActionForState('idle');
		expect(action.eyebrow).toMatch(/suggested action/i);
		expect(action.insight).toMatch(/quiet|first-time|new/i);
		expect(action.insightIcon).toBeTruthy();
		expect(action.actions).toHaveLength(3);
		expect(action.actions[0]?.title).toMatch(/first-time chatter|welcome/i);
		expect(action.actions[0]?.icon).toBeTruthy();
		expect(action.actions.every((item) => item.icon && item.detail)).toBe(true);
	});

	it('nudges Active toward a chat debate as the primary action', () => {
		const action = suggestedActionForState('active');
		expect(action.actions[0]?.title).toMatch(/debate/i);
		expect(action.actions[0]?.detail).toMatch(/hot take|A\/B/i);
		expect(action.insight).toMatch(/energy|warming|spark/i);
	});

	it('keeps Hyped and Feral specific to the beat', () => {
		expect(suggestedActionForState('hyped').actions[0]?.title).toMatch(/loudest chatter/i);
		expect(suggestedActionForState('feral').actions[0]?.title).toMatch(/clip/i);
		expect(suggestedActionForState('feral').insight).toMatch(/peak|clip|spike/i);
	});
});
