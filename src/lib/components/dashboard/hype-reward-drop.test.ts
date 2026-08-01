import { describe, expect, it } from 'vitest';
import {
	DEFAULT_REWARD_DROPS,
	detectRewardUnlock,
	isExclusiveDropLive,
	mergeChatWithRewardDrops,
	petStateForExclusiveDrop,
	rewardDropViewForState,
	simulateExclusiveRecipients
} from './hype-reward-drop';
import type { DemoChatLine } from './demo-stream-mock';

describe('hype-reward-drop', () => {
	it('keeps exclusive drops locked below Hyped', () => {
		const idle = rewardDropViewForState('idle');
		expect(idle.phase).toBe('locked');
		expect(idle.title).toMatch(/Hyped/i);
		expect(idle.code).toBeNull();
		expect(idle.recipients).toEqual([]);

		const active = rewardDropViewForState('active');
		expect(active.phase).toBe('locked');
		expect(active.unlockState).toBe('hyped');
	});

	it('arms the Hyped exclusive drop when chat hits Hyped', () => {
		const view = rewardDropViewForState('hyped');
		expect(view.phase).toBe('live');
		expect(view.unlockState).toBe('hyped');
		expect(view.code).toBe(DEFAULT_REWARD_DROPS.hyped.code);
		expect(view.recipients).toHaveLength(DEFAULT_REWARD_DROPS.hyped.slots);
		expect(view.title).toMatch(/exclusive/i);
	});

	it('upgrades to the Feral exclusive drop at peak', () => {
		const view = rewardDropViewForState('feral');
		expect(view.phase).toBe('live');
		expect(view.unlockState).toBe('feral');
		expect(view.code).toBe(DEFAULT_REWARD_DROPS.feral.code);
		expect(view.recipients).toHaveLength(DEFAULT_REWARD_DROPS.feral.slots);
	});

	it('flags Pip’s drop band while exclusive drops are live', () => {
		expect(isExclusiveDropLive('idle')).toBe(false);
		expect(isExclusiveDropLive('hyped')).toBe(true);
		expect(petStateForExclusiveDrop('hyped')).toBe('hyped');
		expect(petStateForExclusiveDrop('feral')).toBe('feral');
		expect(petStateForExclusiveDrop('active')).toBe('active');
	});

	it('detects unlock only when crossing into a reward tier', () => {
		expect(detectRewardUnlock('idle', 'active')).toBeNull();
		expect(detectRewardUnlock('active', 'hyped')?.id).toBe(DEFAULT_REWARD_DROPS.hyped.id);
		expect(detectRewardUnlock('hyped', 'feral')?.id).toBe(DEFAULT_REWARD_DROPS.feral.id);
		expect(detectRewardUnlock('feral', 'hyped')).toBeNull();
		expect(detectRewardUnlock('hyped', 'hyped')).toBeNull();
	});

	it('simulates stable exclusive recipients per drop', () => {
		const a = simulateExclusiveRecipients(DEFAULT_REWARD_DROPS.hyped);
		const b = simulateExclusiveRecipients(DEFAULT_REWARD_DROPS.hyped);
		expect(a).toEqual(b);
		expect(a).toHaveLength(DEFAULT_REWARD_DROPS.hyped.slots);
		expect(new Set(a).size).toBe(a.length);
	});

	it('injects drop announcement lines into simulated chat when live', () => {
		const base: DemoChatLine[] = [
			{ id: 'hyped-0', user: 'clip_hunter', text: 'clip that NOW', badge: null }
		];
		const merged = mergeChatWithRewardDrops('hyped', base);
		expect(merged[0]?.user).toBe('HypeStudio');
		expect(merged[0]?.text).toMatch(/EXCLUSIVE DROP/i);
		expect(merged[0]?.text).toContain(DEFAULT_REWARD_DROPS.hyped.code);
		expect(merged.some((line) => line.user === 'clip_hunter')).toBe(true);

		const idleMerged = mergeChatWithRewardDrops('idle', base);
		expect(idleMerged).toEqual(base);
	});
});
