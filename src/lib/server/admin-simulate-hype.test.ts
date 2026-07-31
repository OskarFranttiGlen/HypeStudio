import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/database.types';

const { startSessionForChannel } = vi.hoisted(() => ({
	startSessionForChannel: vi.fn(async () => 'session-1')
}));

vi.mock('$lib/server/kick/provision', () => ({ startSessionForChannel }));
vi.mock('$lib/server/studio-settings', () => ({
	resolveStudioConfig: vi.fn(async () => ({
		petName: 'Pip',
		windowSeconds: 30,
		levels: {
			idle: { minScore: 0 },
			active: { minScore: 15 },
			hyped: { minScore: 60 },
			feral: { minScore: 180 }
		}
	}))
}));
const { upsertHypeConfigForSession, loadHypeConfigPayload } = vi.hoisted(() => ({
	upsertHypeConfigForSession: vi.fn(async () => {}),
	loadHypeConfigPayload: vi.fn(async () => ({
		captionEnabled: true,
		windowSeconds: 30,
		t1: 15,
		t2: 60,
		t3: 180
	}))
}));

vi.mock('$lib/server/hype-config', () => ({
	upsertHypeConfigForSession,
	loadHypeConfigPayload
}));

import { scoreForHypeState } from '$lib/hype-engine/score-for-state';
import { simulateHypeForUser } from './admin-simulate-hype';

const AUTH_USER_ID = '0f7861b0-0f83-4ff0-b4d7-39dcc6d755c9';
const KICK_USER_ID = '424242';

function createAdmin(options: {
	linkedChannelId?: string | null;
	kickChannelId?: string | null;
	staleChannelId?: string | null;
}): {
	admin: SupabaseClient<Database>;
	updates: Array<{ table: string; values: Record<string, unknown> }>;
	hypeStateUpserts: Array<Record<string, unknown>>;
} {
	const updates: Array<{ table: string; values: Record<string, unknown> }> = [];
	const hypeStateUpserts: Array<Record<string, unknown>> = [];

	const admin = {
		from(table: string) {
			if (table === 'channels') {
				return {
					select: () => ({
						eq: (column: string, value: string) => ({
							maybeSingle: () => {
								if (column === 'auth_user_id' && value === AUTH_USER_ID) {
									return Promise.resolve({
										data: options.linkedChannelId
											? { kick_channel_id: options.linkedChannelId, auth_user_id: AUTH_USER_ID }
											: null,
										error: null
									});
								}
								if (column === 'kick_channel_id' && value === KICK_USER_ID) {
									return Promise.resolve({
										data: options.kickChannelId
											? { kick_channel_id: options.kickChannelId, auth_user_id: null }
											: null,
										error: null
									});
								}
								if (column === 'auth_user_id' && options.staleChannelId) {
									return Promise.resolve({
										data: { kick_channel_id: options.staleChannelId },
										error: null
									});
								}
								return Promise.resolve({ data: null, error: null });
							},
							neq: () => ({
								maybeSingle: () =>
									Promise.resolve({
										data: options.staleChannelId
											? { kick_channel_id: options.staleChannelId }
											: null,
										error: null
									})
							})
						})
					}),
					update: (values: Record<string, unknown>) => ({
						eq: () => {
							updates.push({ table, values });
							return Promise.resolve({ error: null });
						}
					}),
					upsert: () => Promise.resolve({ error: null })
				};
			}
			if (table === 'users') {
				return { upsert: () => Promise.resolve({ error: null }) };
			}
			if (table === 'hype_states') {
				return {
					upsert: (values: Record<string, unknown>) => {
						hypeStateUpserts.push(values);
						return Promise.resolve({ error: null });
					}
				};
			}
			if (table === 'hype_config') {
				return {
					select: () => ({
						eq: () => ({
							maybeSingle: () =>
								Promise.resolve({
									data: { t1: 15, t2: 60, t3: 180 },
									error: null
								})
						})
					})
				};
			}
			if (table === 'hype_scores') {
				return { insert: () => Promise.resolve({ error: null }) };
			}
			throw new Error(`unexpected table ${table}`);
		},
		auth: {
			admin: {
				getUserById: vi.fn(async () => ({
					data: {
						user: {
							id: AUTH_USER_ID,
							user_metadata: {
								user_id: Number(KICK_USER_ID),
								username: 'OskarFranttiGlen',
								name: 'Oskar'
							}
						}
					},
					error: null
				}))
			}
		}
	} as unknown as SupabaseClient<Database>;

	return { admin, updates, hypeStateUpserts };
}

describe('scoreForHypeState', () => {
	it('maps pet states to representative scores', () => {
		expect(scoreForHypeState('idle')).toBe(0);
		expect(scoreForHypeState('hyped')).toBeGreaterThan(scoreForHypeState('active'));
	});
});

describe('simulateHypeForUser', () => {
	it('bootstraps users and channel before setting hype state', async () => {
		const { admin } = createAdmin({});
		const result = await simulateHypeForUser(admin, {
			authUserId: AUTH_USER_ID,
			username: 'OskarFranttiGlen',
			state: 'hyped'
		});

		expect(result).toMatchObject({ ok: true, state: 'hyped', channelBootstrapped: true });
		expect(startSessionForChannel).toHaveBeenCalledWith(admin, KICK_USER_ID);
		expect(upsertHypeConfigForSession).toHaveBeenCalledWith(
			admin,
			'session-1',
			expect.objectContaining({ captionEnabled: true })
		);
	});

	it('links an existing kick channel when auth_user_id is missing', async () => {
		const { admin, updates } = createAdmin({
			kickChannelId: KICK_USER_ID,
			staleChannelId: '999999999'
		});

		const result = await simulateHypeForUser(admin, {
			authUserId: AUTH_USER_ID,
			username: 'OskarFranttiGlen',
			state: 'hyped'
		});

		expect(result).toMatchObject({ ok: true, channelBootstrapped: false });
		expect(startSessionForChannel).toHaveBeenCalledWith(admin, KICK_USER_ID);
		expect(updates).toEqual(
			expect.arrayContaining([
				{ table: 'channels', values: { auth_user_id: null } },
				{ table: 'channels', values: { auth_user_id: AUTH_USER_ID } }
			])
		);
	});

	it('updates hype state again when channel is already linked', async () => {
		const { admin, hypeStateUpserts } = createAdmin({ linkedChannelId: KICK_USER_ID });

		await simulateHypeForUser(admin, {
			authUserId: AUTH_USER_ID,
			username: 'OskarFranttiGlen',
			state: 'hyped'
		});
		await simulateHypeForUser(admin, {
			authUserId: AUTH_USER_ID,
			username: 'OskarFranttiGlen',
			state: 'feral'
		});

		expect(hypeStateUpserts).toHaveLength(2);
		expect(hypeStateUpserts[1]).toMatchObject({ state: 'feral', session_id: 'session-1' });
	});
});
