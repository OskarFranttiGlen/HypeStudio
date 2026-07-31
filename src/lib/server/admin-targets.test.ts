import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/database.types';
import { listAdminSimulateTargets } from './admin-targets';

const AUTH_USER_ID = '0f7861b0-0f83-4ff0-b4d7-39dcc6d755c9';

function createAdmin(options: {
	channels?: { auth_user_id: string; username: string; kick_channel_id: string }[];
	sessions?: { id: string; channel_id: string }[];
	authUsers?: { id: string; email?: string; user_metadata?: Record<string, unknown> }[];
}): SupabaseClient<Database> {
	return {
		from(table: string) {
			if (table === 'channels') {
				return {
					select: () => ({
						not: () => ({
							order: () =>
								Promise.resolve({
									data: options.channels ?? [],
									error: null
								})
						})
					})
				};
			}
			if (table === 'sessions') {
				return {
					select: () => ({
						in: () => ({
							is: () =>
								Promise.resolve({
									data: options.sessions ?? [],
									error: null
								})
						})
					})
				};
			}
			throw new Error(`unexpected table ${table}`);
		},
		auth: {
			admin: {
				listUsers: vi.fn(async () => ({
					data: { users: options.authUsers ?? [] },
					error: null
				}))
			}
		}
	} as unknown as SupabaseClient<Database>;
}

describe('listAdminSimulateTargets', () => {
	it('lists auth users even when they have no channel row', async () => {
		const targets = await listAdminSimulateTargets(
			createAdmin({
				channels: [],
				authUsers: [
					{
						id: AUTH_USER_ID,
						email: 'nick@example.com',
						user_metadata: { user_id: 123, username: 'nickkick', name: 'Nick' }
					}
				]
			})
		);

		expect(targets).toEqual([
			{
				authUserId: AUTH_USER_ID,
				username: 'nickkick',
				channelId: '',
				activeSessionId: null
			}
		]);
	});

	it('prefers channel username and live session from db', async () => {
		const targets = await listAdminSimulateTargets(
			createAdmin({
				channels: [
					{
						auth_user_id: AUTH_USER_ID,
						username: 'nick-live',
						kick_channel_id: '42'
					}
				],
				sessions: [{ id: 'sess-1', channel_id: '42' }],
				authUsers: [
					{
						id: AUTH_USER_ID,
						user_metadata: { username: 'nickkick' }
					}
				]
			})
		);

		expect(targets).toEqual([
			{
				authUserId: AUTH_USER_ID,
				username: 'nick-live',
				channelId: '42',
				activeSessionId: 'sess-1'
			}
		]);
	});
});
