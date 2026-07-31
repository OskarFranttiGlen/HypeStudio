import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/database.types';
import { computeWindowScore, messageWeight, resolveScoreState } from '$lib/hype-engine/score';
import { recomputeSessionHype } from './hype-recompute';

const SESSION_ID = '11111111-1111-4111-8111-111111111111';

describe('recomputeSessionHype decay', () => {
	it('drops score as messages age out of the rolling window', () => {
		const now = new Date('2026-01-01T00:01:00Z');
		const windowSeconds = 30;
		const message = messageWeight({
			createdAt: new Date('2026-01-01T00:00:00Z'),
			now,
			windowSeconds,
			role: 'viewer',
			subscriberTier: 0,
			isFounder: false,
			isVerified: false,
			accountCreatedAt: null
		});

		const freshScore = computeWindowScore(
			[
				{
					createdAt: new Date('2026-01-01T00:00:59Z'),
					now,
					windowSeconds,
					role: 'viewer',
					subscriberTier: 0,
					isFounder: false,
					isVerified: false,
					accountCreatedAt: null
				}
			],
			now,
			windowSeconds
		);

		const agedOutScore = computeWindowScore(
			[
				{
					createdAt: new Date('2026-01-01T00:00:00Z'),
					now,
					windowSeconds,
					role: 'viewer',
					subscriberTier: 0,
					isFounder: false,
					isVerified: false,
					accountCreatedAt: null
				}
			],
			now,
			windowSeconds
		);

		expect(message).toBeGreaterThan(0);
		expect(freshScore).toBeGreaterThan(agedOutScore);
		expect(resolveScoreState(freshScore).length).toBeGreaterThan(0);
		expect(resolveScoreState(agedOutScore)).toBe('idle');
	});
});

describe('recomputeSessionHype persistence', () => {
	it('marks spike on idle to hyped transition', async () => {
		const upserts: unknown[] = [];
		const admin = {
			from: vi.fn((table: string) => {
				if (table === 'hype_config') {
					return {
						select: () => ({
							eq: () => ({
								maybeSingle: () =>
									Promise.resolve({
										data: { window_seconds: 30, t1: 1, t2: 5, t3: 20 },
										error: null
									})
							})
						})
					};
				}
				if (table === 'messages') {
					return {
						select: () => ({
							eq: () => ({
								gte: () => ({
									order: () =>
										Promise.resolve({
											data: [
												{
													created_at: '2026-01-01T00:00:59Z',
													author_user_id: '7'
												},
												{
													created_at: '2026-01-01T00:00:59Z',
													author_user_id: '7'
												},
												{
													created_at: '2026-01-01T00:00:59Z',
													author_user_id: '7'
												},
												{
													created_at: '2026-01-01T00:00:59Z',
													author_user_id: '7'
												},
												{
													created_at: '2026-01-01T00:00:59Z',
													author_user_id: '7'
												},
												{
													created_at: '2026-01-01T00:00:59Z',
													author_user_id: '7'
												},
												{
													created_at: '2026-01-01T00:00:59Z',
													author_user_id: '7'
												},
												{
													created_at: '2026-01-01T00:00:59Z',
													author_user_id: '7'
												},
												{
													created_at: '2026-01-01T00:00:59Z',
													author_user_id: '7'
												},
												{
													created_at: '2026-01-01T00:00:59Z',
													author_user_id: '7'
												},
												{
													created_at: '2026-01-01T00:00:59Z',
													author_user_id: '7'
												},
												{
													created_at: '2026-01-01T00:00:59Z',
													author_user_id: '7'
												},
												{
													created_at: '2026-01-01T00:00:59Z',
													author_user_id: '7'
												},
												{
													created_at: '2026-01-01T00:00:59Z',
													author_user_id: '7'
												},
												{
													created_at: '2026-01-01T00:00:59Z',
													author_user_id: '7'
												},
												{
													created_at: '2026-01-01T00:00:59Z',
													author_user_id: '7'
												}
											],
											error: null
										})
								})
							})
						})
					};
				}
				if (table === 'users') {
					return {
						select: () => ({
							in: () =>
								Promise.resolve({
									data: [
										{
											kick_user_id: '7',
											is_broadcaster: false,
											is_moderator: false,
											is_vip: false,
											subscriber_tier: 0,
											is_founder: false,
											is_verified: false,
											account_created_at: null
										}
									],
									error: null
								})
						})
					};
				}
				if (table === 'hype_states') {
					return {
						select: () => ({
							eq: () => ({
								maybeSingle: () =>
									Promise.resolve({ data: { state: 'idle', score: 0 }, error: null })
							})
						}),
						upsert: (row: unknown) => {
							upserts.push(row);
							return Promise.resolve({ error: null });
						}
					};
				}
				if (table === 'hype_scores') {
					return {
						select: () => ({
							eq: () => ({
								order: () => ({
									limit: () => ({
										maybeSingle: () => Promise.resolve({ data: null, error: null })
									})
								})
							})
						}),
						insert: () => Promise.resolve({ error: null })
					};
				}
				throw new Error(`Unexpected table ${table}`);
			})
		} as unknown as SupabaseClient<Database>;

		const result = await recomputeSessionHype(admin, SESSION_ID, new Date('2026-01-01T00:01:00Z'));

		expect(result.spike).toBe(true);
		expect(result.state).toBe('hyped');
		expect(upserts).toHaveLength(1);
	});

	it('skips recompute while admin simulate pin is active', async () => {
		const admin = {
			from: vi.fn((table: string) => {
				if (table === 'hype_states') {
					return {
						select: () => ({
							eq: () => ({
								maybeSingle: () =>
									Promise.resolve({
										data: {
											state: 'feral',
											score: 260,
											simulated_until: '2026-01-01T00:05:00.000Z'
										},
										error: null
									})
							})
						})
					};
				}
				throw new Error(`Unexpected table ${table}`);
			})
		} as unknown as SupabaseClient<Database>;

		const result = await recomputeSessionHype(admin, SESSION_ID, new Date('2026-01-01T00:01:00Z'));

		expect(result).toMatchObject({ state: 'feral', score: 260, changed: false, spike: false });
	});
});
