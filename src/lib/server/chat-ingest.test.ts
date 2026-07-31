import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/database.types';
import {
	ingestChatMessage,
	parseChatMessageEvent,
	resolveChannelIdFromEvent
} from '$lib/server/chat-ingest';

const SESSION_ID = '11111111-1111-4111-8111-111111111111';
const CHANNEL_ID = '42';

function chatEvent(messageId = 'msg-1') {
	return parseChatMessageEvent({
		data: {
			message_id: messageId,
			content: 'Pog',
			created_at: '2026-01-01T00:00:00Z',
			broadcaster: { user_id: Number(CHANNEL_ID) },
			sender: { user_id: 7, username: 'fan1' }
		}
	});
}

type TableName = 'sessions' | 'messages' | 'users' | 'hype_config' | 'hype_states' | 'hype_scores';

interface MockState {
	existingKickMessageIds: Set<string>;
	insertedMessages: unknown[];
	hypeUpdates: unknown[];
}

function createMockAdmin(state: MockState): SupabaseClient<Database> {
	const from = vi.fn((table: TableName) => {
		if (table === 'sessions') {
			return {
				select: () => ({
					eq: () => ({
						is: () => ({
							order: () => ({
								limit: () => ({
									maybeSingle: () => Promise.resolve({ data: { id: SESSION_ID }, error: null })
								})
							})
						})
					})
				})
			};
		}

		if (table === 'users') {
			return {
				upsert: () => Promise.resolve({ error: null }),
				select: () => ({
					in: () =>
						Promise.resolve({
							data: [
								{
									kick_user_id: '7',
									username: 'fan1',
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

		if (table === 'messages') {
			return {
				select: () => ({
					eq: () => ({
						eq: (_sessionCol: string, kickMessageId: string) => ({
							maybeSingle: () =>
								Promise.resolve({
									data: state.existingKickMessageIds.has(kickMessageId) ? { id: 1 } : null,
									error: null
								})
						}),
						gte: () => ({
							order: () =>
								Promise.resolve({
									data: [{ created_at: '2026-01-01T00:00:00Z', author_user_id: '7' }],
									error: null
								})
						})
					})
				}),
				insert: (row: { kick_message_id?: string | null }) => {
					const kickMessageId = row.kick_message_id ?? null;
					if (kickMessageId && state.existingKickMessageIds.has(kickMessageId)) {
						return Promise.resolve({
							error: { code: '23505', message: 'duplicate key value' }
						});
					}
					if (kickMessageId) state.existingKickMessageIds.add(kickMessageId);
					state.insertedMessages.push(row);
					return Promise.resolve({ error: null });
				}
			};
		}

		if (table === 'hype_config') {
			return {
				select: () => ({
					eq: () => ({
						maybeSingle: () => Promise.resolve({ data: null, error: null })
					})
				})
			};
		}

		if (table === 'hype_states') {
			return {
				select: () => ({
					eq: () => ({
						maybeSingle: () => Promise.resolve({ data: { state: 'idle' }, error: null })
					})
				}),
				upsert: (row: unknown) => {
					state.hypeUpdates.push(row);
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
	});

	return { from } as unknown as SupabaseClient<Database>;
}

describe('parseChatMessageEvent', () => {
	it('reads nested chat payload fields', () => {
		const event = chatEvent();

		expect(event.message_id).toBe('msg-1');
		expect(event.content).toBe('Pog');
		expect(resolveChannelIdFromEvent(event)).toBe('42');
	});
});

describe('ingestChatMessage dedup', () => {
	it('skips insert when kick_message_id already exists for session', async () => {
		const state: MockState = {
			existingKickMessageIds: new Set(['msg-dup']),
			insertedMessages: [],
			hypeUpdates: []
		};
		const admin = createMockAdmin(state);

		const result = await ingestChatMessage(admin, CHANNEL_ID, chatEvent('msg-dup'), {});

		expect(result?.duplicate).toBe(true);
		expect(result?.sessionId).toBe(SESSION_ID);
		expect(state.insertedMessages).toHaveLength(0);
		expect(state.hypeUpdates).toHaveLength(0);
	});

	it('inserts when kick_message_id is new', async () => {
		const state: MockState = {
			existingKickMessageIds: new Set(),
			insertedMessages: [],
			hypeUpdates: []
		};
		const admin = createMockAdmin(state);

		const result = await ingestChatMessage(admin, CHANNEL_ID, chatEvent('msg-new'), {});

		expect(result?.duplicate).toBeUndefined();
		expect(state.insertedMessages).toHaveLength(1);
		expect(state.hypeUpdates).toHaveLength(1);
	});
});
