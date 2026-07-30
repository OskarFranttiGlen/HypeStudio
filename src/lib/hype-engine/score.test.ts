import { describe, expect, it } from 'vitest';
import {
	computeWindowScore,
	messageWeight,
	resolveAuthorRole,
	resolveScoreState
} from './score';

describe('messageWeight', () => {
	it('weights moderators above viewers', () => {
		const now = new Date('2026-01-01T00:00:30Z');
		const createdAt = new Date('2026-01-01T00:00:20Z');
		const mod = messageWeight({
			createdAt,
			now,
			windowSeconds: 30,
			role: 'moderator',
			subscriberTier: 0,
			isFounder: false,
			isVerified: false,
			accountCreatedAt: null
		});
		const viewer = messageWeight({
			createdAt,
			now,
			windowSeconds: 30,
			role: 'viewer',
			subscriberTier: 0,
			isFounder: false,
			isVerified: false,
			accountCreatedAt: null
		});
		expect(mod).toBeGreaterThan(viewer);
	});
});

describe('resolveScoreState', () => {
	it('maps default thresholds', () => {
		expect(resolveScoreState(0)).toBe('idle');
		expect(resolveScoreState(15)).toBe('active');
		expect(resolveScoreState(60)).toBe('hyped');
		expect(resolveScoreState(180)).toBe('feral');
	});
});

describe('computeWindowScore', () => {
	it('ignores messages outside the rolling window', () => {
		const now = new Date('2026-01-01T00:01:00Z');
		const score = computeWindowScore(
			[
				{
					createdAt: new Date('2026-01-01T00:00:20Z'),
					now,
					windowSeconds: 30,
					role: resolveAuthorRole({ isBroadcaster: false, isModerator: false, isVip: false, isSubscriber: false }),
					subscriberTier: 0,
					isFounder: false,
					isVerified: false,
					accountCreatedAt: null
				},
				{
					createdAt: new Date('2026-01-01T00:00:10Z'),
					now,
					windowSeconds: 30,
					role: resolveAuthorRole({ isBroadcaster: false, isModerator: false, isVip: false, isSubscriber: false }),
					subscriberTier: 0,
					isFounder: false,
					isVerified: false,
					accountCreatedAt: null
				}
			],
			now,
			30
		);
		expect(score).toBe(0);
	});
});
