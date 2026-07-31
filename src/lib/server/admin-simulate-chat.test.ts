import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/database.types';

const { ingestChatMessage, startSessionForChannel } = vi.hoisted(() => ({
	ingestChatMessage: vi.fn(),
	startSessionForChannel: vi.fn()
}));

vi.mock('$lib/server/chat-ingest', async (importOriginal) => {
	const actual = await importOriginal<typeof import('$lib/server/chat-ingest')>();
	return {
		...actual,
		ingestChatMessage
	};
});

vi.mock('$lib/server/kick/provision', () => ({
	startSessionForChannel
}));

import { simulateChatForUser } from './admin-simulate-chat';

const AUTH_USER_ID = '11111111-1111-4111-8111-111111111111';
const CHANNEL_ID = '42';

function createAdmin(existingSessionId: string | null = null): SupabaseClient<Database> {
	return {
		from(table: string) {
			if (table === 'channels') {
				return {
					select: () => ({
						eq: () => ({
							maybeSingle: () =>
								Promise.resolve({
									data: { kick_channel_id: CHANNEL_ID, username: 'streamer' },
									error: null
								})
						})
					})
				};
			}
			if (table === 'sessions') {
				return {
					select: () => ({
						eq: () => ({
							is: () => ({
								maybeSingle: () =>
									Promise.resolve({
										data: existingSessionId ? { id: existingSessionId } : null,
										error: null
									})
							})
						})
					})
				};
			}
			throw new Error(`unexpected table ${table}`);
		}
	} as unknown as SupabaseClient<Database>;
}

describe('simulateChatForUser', () => {
	it('starts session and ingests admin chat message', async () => {
		startSessionForChannel.mockResolvedValue('session-1');
		ingestChatMessage.mockResolvedValue({
			sessionId: 'session-1',
			score: 55,
			state: 'active',
			spike: false
		});

		const result = await simulateChatForUser(createAdmin(), {
			authUserId: AUTH_USER_ID,
			content: 'Pog'
		});

		expect(startSessionForChannel).toHaveBeenCalledWith(expect.anything(), CHANNEL_ID);
		expect(ingestChatMessage).toHaveBeenCalled();
		expect(result).toEqual({
			ok: true,
			sessionId: 'session-1',
			score: 55,
			state: 'active',
			spike: false,
			sessionStarted: true
		});
	});

	it('returns channel_not_found when user has no channel', async () => {
		const admin = {
			from: () => ({
				select: () => ({
					eq: () => ({
						maybeSingle: () => Promise.resolve({ data: null, error: null })
					})
				})
			})
		} as unknown as SupabaseClient<Database>;

		const result = await simulateChatForUser(admin, {
			authUserId: AUTH_USER_ID,
			content: 'Pog'
		});

		expect(result).toEqual({ ok: false, error: 'channel_not_found' });
	});
});
