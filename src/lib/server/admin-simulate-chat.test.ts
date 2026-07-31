import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/database.types';

const { bootstrapSimSession, recomputeSessionHype, triggerSentimentOnSpike } = vi.hoisted(() => ({
	bootstrapSimSession: vi.fn(),
	recomputeSessionHype: vi.fn(),
	triggerSentimentOnSpike: vi.fn(async () => undefined)
}));

vi.mock('$lib/server/admin-simulate-hype', () => ({ bootstrapSimSession }));
vi.mock('$lib/server/hype-recompute', () => ({ recomputeSessionHype }));
vi.mock('$lib/server/sentiment/pipeline', () => ({ triggerSentimentOnSpike }));

import { simulateChatForUser } from './admin-simulate-chat';

const AUTH_USER_ID = 'auth-1';
const SESSION_ID = 'session-1';
const CHANNEL_ID = '900000001';

type InsertRow = Record<string, unknown>;

function createAdmin() {
	const calls = {
		holdUpdate: 0,
		userUpserts: [] as InsertRow[][],
		messageInserts: [] as InsertRow[][]
	};

	const admin = {
		from(table: string) {
			if (table === 'hype_states') {
				return {
					update: (values: Record<string, unknown>) => ({
						eq: (col: string, value: string) => {
							expect(values).toEqual({ simulated_until: null });
							expect(col).toBe('session_id');
							expect(value).toBe(SESSION_ID);
							calls.holdUpdate += 1;
							return Promise.resolve({ error: null });
						}
					})
				};
			}
			if (table === 'users') {
				return {
					upsert: (rows: InsertRow[], opts: { onConflict: string }) => {
						expect(opts.onConflict).toBe('kick_user_id');
						calls.userUpserts.push(rows);
						return Promise.resolve({ error: null });
					}
				};
			}
			if (table === 'messages') {
				return {
					insert: (rows: InsertRow[]) => {
						calls.messageInserts.push(rows);
						return Promise.resolve({ error: null });
					}
				};
			}
			throw new Error(`unexpected table ${table}`);
		}
	} as unknown as SupabaseClient<Database>;

	return { admin, calls };
}

describe('simulateChatForUser', () => {
	it('rejects an unknown scenario', async () => {
		const { admin } = createAdmin();
		const result = await simulateChatForUser(admin, {
			authUserId: AUTH_USER_ID,
			username: 'streamer',
			scenario: 'unknown' as never
		});
		expect(result).toMatchObject({ ok: false, error: 'invalid_scenario' });
	});

	it('bootstraps, clears the hold, upserts senders, inserts messages, and recomputes', async () => {
		bootstrapSimSession.mockResolvedValueOnce({
			ok: true,
			sessionId: SESSION_ID,
			channelId: CHANNEL_ID,
			bootstrapped: true
		});
		recomputeSessionHype.mockResolvedValueOnce({
			sessionId: SESSION_ID,
			score: 210,
			state: 'feral',
			spike: true,
			changed: true,
			previousState: 'active'
		});

		const { admin, calls } = createAdmin();
		const result = await simulateChatForUser(admin, {
			authUserId: AUTH_USER_ID,
			username: 'streamer',
			scenario: 'feral',
			count: 10
		});

		expect(bootstrapSimSession).toHaveBeenCalledWith(admin, AUTH_USER_ID, 'streamer');
		expect(result).toMatchObject({
			ok: true,
			sessionId: SESSION_ID,
			score: 210,
			state: 'feral',
			spike: true,
			messagesSent: 10,
			channelBootstrapped: true
		});
		expect(calls.holdUpdate).toBe(1);
		expect(calls.userUpserts).toHaveLength(1);
		expect(calls.userUpserts[0]!.length).toBeGreaterThan(0);
		expect(calls.messageInserts).toHaveLength(1);
		expect(calls.messageInserts[0]).toHaveLength(10);
		expect(recomputeSessionHype).toHaveBeenCalledWith(admin, SESSION_ID, expect.any(Date));
		expect(triggerSentimentOnSpike).toHaveBeenCalledWith(admin, {
			sessionId: SESSION_ID,
			score: 210,
			state: 'feral',
			spike: true
		});
	});

	it('propagates bootstrap failures', async () => {
		bootstrapSimSession.mockResolvedValueOnce({
			ok: false,
			error: 'bootstrap_failed',
			step: 'channel'
		});

		const { admin, calls } = createAdmin();
		const result = await simulateChatForUser(admin, {
			authUserId: AUTH_USER_ID,
			username: 'streamer',
			scenario: 'hyped'
		});

		expect(result).toMatchObject({ ok: false, error: 'bootstrap_failed', step: 'channel' });
		expect(calls.holdUpdate).toBe(0);
		expect(calls.messageInserts).toHaveLength(0);
		expect(triggerSentimentOnSpike).not.toHaveBeenCalled();
	});

	it('stamps messages with staggered timestamps inside the window', async () => {
		bootstrapSimSession.mockResolvedValueOnce({
			ok: true,
			sessionId: SESSION_ID,
			channelId: CHANNEL_ID,
			bootstrapped: false
		});
		recomputeSessionHype.mockResolvedValueOnce({
			sessionId: SESSION_ID,
			score: 5,
			state: 'idle',
			spike: false,
			changed: true,
			previousState: null
		});

		const { admin, calls } = createAdmin();
		await simulateChatForUser(admin, {
			authUserId: AUTH_USER_ID,
			username: 'streamer',
			scenario: 'calm',
			count: 4
		});

		const inserted = calls.messageInserts[0]!;
		const timestamps = inserted.map((row) => Date.parse(row.created_at as string));
		expect(timestamps).toEqual([...timestamps].sort((a, b) => b - a)); // descending = newest first
		const spread = Math.max(...timestamps) - Math.min(...timestamps);
		expect(spread).toBeGreaterThan(0);
	});

	it('uses calibrated scenario default count when count is omitted', async () => {
		bootstrapSimSession.mockResolvedValueOnce({
			ok: true,
			sessionId: SESSION_ID,
			channelId: CHANNEL_ID,
			bootstrapped: false
		});
		recomputeSessionHype.mockResolvedValueOnce({
			sessionId: SESSION_ID,
			score: 210,
			state: 'feral',
			spike: true,
			changed: true,
			previousState: null
		});

		const { admin, calls } = createAdmin();
		const result = await simulateChatForUser(admin, {
			authUserId: AUTH_USER_ID,
			username: 'streamer',
			scenario: 'feral'
		});

		expect(result).toMatchObject({ ok: true, messagesSent: 70 });
		expect(calls.messageInserts[0]).toHaveLength(70);
	});

	it('fails when message insert errors', async () => {
		bootstrapSimSession.mockResolvedValueOnce({
			ok: true,
			sessionId: SESSION_ID,
			channelId: CHANNEL_ID,
			bootstrapped: false
		});

		const admin = {
			from(table: string) {
				if (table === 'hype_states') {
					return {
						update: () => ({
							eq: () => Promise.resolve({ error: null })
						})
					};
				}
				if (table === 'users') {
					return {
						upsert: () => Promise.resolve({ error: null })
					};
				}
				if (table === 'messages') {
					return {
						insert: () => Promise.resolve({ error: { message: 'insert denied', code: '42501' } })
					};
				}
				throw new Error(`unexpected table ${table}`);
			}
		} as unknown as SupabaseClient<Database>;

		const result = await simulateChatForUser(admin, {
			authUserId: AUTH_USER_ID,
			username: 'streamer',
			scenario: 'active',
			count: 5
		});

		expect(result.ok).toBe(false);
		if (!result.ok) {
			expect(result.step).toBe('messages');
			expect(result.error).toMatch(/database_permission_denied|bootstrap_failed/);
		}
		expect(recomputeSessionHype).not.toHaveBeenCalled();
	});
});
