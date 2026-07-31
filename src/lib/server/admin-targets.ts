import type { SupabaseClient } from '@supabase/supabase-js';
import type { User } from '@supabase/supabase-js';
import type { Database } from '$lib/database.types';
import { getKickIdentity } from '$lib/server/kick/identity';

export interface AdminSimulateTarget {
	authUserId: string;
	username: string;
	channelId: string;
	activeSessionId: string | null;
}

function usernameForAuthUser(user: User): string {
	const kick = getKickIdentity(user);
	if (kick?.username) return kick.username;
	if (kick?.displayName) return kick.displayName;
	if (user.email) return user.email.split('@')[0] ?? user.id;
	return user.id.slice(0, 8);
}

export async function listAdminSimulateTargets(
	admin: SupabaseClient<Database>
): Promise<AdminSimulateTarget[]> {
	const { data: channels, error: channelsError } = await admin
		.from('channels')
		.select('auth_user_id, username, kick_channel_id')
		.not('auth_user_id', 'is', null)
		.order('username');

	if (channelsError) {
		console.error('admin list channels failed', channelsError.message);
	}

	const channelIds = (channels ?? []).map((row) => row.kick_channel_id);
	const { data: sessions } = channelIds.length
		? await admin
				.from('sessions')
				.select('id, channel_id')
				.in('channel_id', channelIds)
				.is('ended_at', null)
		: { data: [] as { id: string; channel_id: string }[] };

	const sessionByChannel = new Map((sessions ?? []).map((row) => [row.channel_id, row.id]));

	const byAuthId = new Map<string, AdminSimulateTarget>();

	for (const row of channels ?? []) {
		if (!row.auth_user_id) continue;
		byAuthId.set(row.auth_user_id, {
			authUserId: row.auth_user_id,
			username: row.username ?? row.kick_channel_id,
			channelId: row.kick_channel_id,
			activeSessionId: sessionByChannel.get(row.kick_channel_id) ?? null
		});
	}

	const { data: authData, error: authError } = await admin.auth.admin.listUsers({ perPage: 200 });
	if (authError) {
		console.error('admin listUsers failed', authError.message);
		throw new Error(`auth_users_unavailable:${authError.message}`);
	}
	for (const user of authData.users) {
		if (byAuthId.has(user.id)) continue;
		byAuthId.set(user.id, {
			authUserId: user.id,
			username: usernameForAuthUser(user),
			channelId: '',
			activeSessionId: null
		});
	}

	return [...byAuthId.values()].sort((a, b) => a.username.localeCompare(b.username));
}
