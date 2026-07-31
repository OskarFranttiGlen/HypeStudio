import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/database.types';

export interface AdminSimulateTarget {
	authUserId: string;
	username: string;
	channelId: string;
	activeSessionId: string | null;
}

export async function listAdminSimulateTargets(
	admin: SupabaseClient<Database>
): Promise<AdminSimulateTarget[]> {
	const { data: channels } = await admin
		.from('channels')
		.select('auth_user_id, username, kick_channel_id')
		.not('auth_user_id', 'is', null)
		.order('username');

	const channelIds = (channels ?? []).map((row) => row.kick_channel_id);
	const { data: sessions } = channelIds.length
		? await admin
				.from('sessions')
				.select('id, channel_id')
				.in('channel_id', channelIds)
				.is('ended_at', null)
		: { data: [] as { id: string; channel_id: string }[] };

	const sessionByChannel = new Map((sessions ?? []).map((row) => [row.channel_id, row.id]));

	return (channels ?? [])
		.filter((row): row is typeof row & { auth_user_id: string } => Boolean(row.auth_user_id))
		.map((row) => ({
			authUserId: row.auth_user_id,
			username: row.username ?? row.kick_channel_id,
			channelId: row.kick_channel_id,
			activeSessionId: sessionByChannel.get(row.kick_channel_id) ?? null
		}));
}
