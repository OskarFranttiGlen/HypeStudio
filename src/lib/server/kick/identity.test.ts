import { describe, expect, it } from 'vitest';
import { getKickIdentity } from '$lib/server/kick/identity';
import type { User } from '@supabase/supabase-js';

describe('getKickIdentity', () => {
	it('reads kick user id from provider metadata', () => {
		const user = {
			id: 'auth-1',
			user_metadata: { user_id: 123, username: 'xqc', name: 'xQc' },
			app_metadata: {},
			identities: [{ provider: 'custom:kick', id: '123', identity_data: {} }]
		} as unknown as User;

		expect(getKickIdentity(user)).toEqual({
			kickUserId: '123',
			username: 'xqc',
			displayName: 'xQc',
			avatarUrl: null
		});
	});
});
