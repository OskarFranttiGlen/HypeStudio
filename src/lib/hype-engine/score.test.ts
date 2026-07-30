import { describe, expect, it } from 'vitest';
import { computeWindowScore, messageWeight, resolveAuthorRole, resolveScoreState } from './score';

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
					role: resolveAuthorRole({
						isBroadcaster: false,
						isModerator: false,
						isVip: false,
						isSubscriber: false
					}),
					subscriberTier: 0,
					isFounder: false,
					isVerified: false,
					accountCreatedAt: null
				},
				{
					createdAt: new Date('2026-01-01T00:00:10Z'),
					now,
					windowSeconds: 30,
					role: resolveAuthorRole({
						isBroadcaster: false,
						isModerator: false,
						isVip: false,
						isSubscriber: false
					}),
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

	it('sums weighted messages inside the window', () => {
		const now = new Date('2026-01-01T00:00:30Z');
		const score = computeWindowScore(
			[
				{
					createdAt: new Date('2026-01-01T00:00:25Z'),
					now,
					windowSeconds: 30,
					role: 'viewer',
					subscriberTier: 0,
					isFounder: false,
					isVerified: false,
					accountCreatedAt: null
				},
				{
					createdAt: new Date('2026-01-01T00:00:20Z'),
					now,
					windowSeconds: 30,
					role: 'viewer',
					subscriberTier: 0,
					isFounder: false,
					isVerified: false,
					accountCreatedAt: null
				}
			],
			now,
			30
		);
		expect(score).toBeGreaterThan(0);
	});
});

describe('resolveAuthorRole precedence', () => {
	it('broadcaster wins, then moderator, vip, subscriber', () => {
		expect(
			resolveAuthorRole({ isBroadcaster: true, isModerator: true, isVip: true, isSubscriber: true })
		).toBe('broadcaster');
		expect(
			resolveAuthorRole({
				isBroadcaster: false,
				isModerator: true,
				isVip: true,
				isSubscriber: true
			})
		).toBe('moderator');
		expect(
			resolveAuthorRole({
				isBroadcaster: false,
				isModerator: false,
				isVip: true,
				isSubscriber: true
			})
		).toBe('vip');
		expect(
			resolveAuthorRole({
				isBroadcaster: false,
				isModerator: false,
				isVip: false,
				isSubscriber: true
			})
		).toBe('subscriber');
	});
});

describe('messageWeight multipliers', () => {
	const base = {
		createdAt: new Date('2026-01-01T00:00:00Z'),
		now: new Date('2026-01-01T00:00:00Z'),
		windowSeconds: 60,
		role: 'viewer' as const,
		subscriberTier: 0,
		isFounder: false,
		isVerified: false,
		accountCreatedAt: null
	};

	it('founder and tier boosts stack above plain viewer', () => {
		const plain = messageWeight(base);
		const founder = messageWeight({ ...base, isFounder: true });
		const tier3 = messageWeight({ ...base, subscriberTier: 3 });
		const tier2 = messageWeight({ ...base, subscriberTier: 2 });
		const tier1 = messageWeight({ ...base, subscriberTier: 1 });
		expect(founder).toBeGreaterThan(tier3);
		expect(tier3).toBeGreaterThan(tier2);
		expect(tier2).toBeGreaterThan(tier1);
		expect(tier1).toBeGreaterThan(plain);
	});

	it('verified adds boost; older accounts get tenure multiplier', () => {
		const plain = messageWeight(base);
		const verified = messageWeight({ ...base, isVerified: true });
		const oldAccount = messageWeight({
			...base,
			accountCreatedAt: new Date('2020-01-01T00:00:00Z')
		});
		expect(verified).toBeGreaterThan(plain);
		expect(oldAccount).toBeGreaterThan(plain);
	});

	it('recency decays toward the window edge; zero window stays at full weight', () => {
		const recent = messageWeight(base);
		const aged = messageWeight({
			...base,
			createdAt: new Date('2025-12-31T23:59:50Z'),
			now: new Date('2026-01-01T00:00:00Z'),
			windowSeconds: 60
		});
		expect(aged).toBeLessThan(recent);

		const zeroWindow = messageWeight({ ...base, windowSeconds: 0 });
		expect(zeroWindow).toBeGreaterThan(0);
	});
});
