import type { PageServerLoad } from './$types';
import type { BuildProfileInput } from '$lib/components/dashboard/profile-model';
import { buildProfileViewModel } from '$lib/components/dashboard/profile-model';
import { getKickIdentity } from '$lib/server/kick/identity';
import { loadPastSessions } from '$lib/server/session-metrics';
import type { User } from '@supabase/supabase-js';

interface KickUserRow {
	display_name: string | null;
	username: string;
	account_created_at: string | null;
	first_seen_at: string;
}

function readString(value: unknown): string | null {
	return typeof value === 'string' && value.length > 0 ? value : null;
}

function resolveProfileInput(
	user: User,
	channel: { kick_channel_id: string; username: string } | null,
	kickUser: KickUserRow | null,
	activeSession: { ended_at: string | null } | null,
	pastSessions: BuildProfileInput['pastSessions'],
	authBypass: boolean
): BuildProfileInput {
	const identity = getKickIdentity(user);
	const channelSlug =
		channel?.username ??
		kickUser?.username ??
		identity?.username ??
		readString(user.user_metadata?.username) ??
		'streamer';
	const displayName = kickUser?.display_name ?? identity?.displayName ?? channelSlug ?? 'Streamer';

	return {
		displayName,
		channelSlug,
		joinedAt: kickUser?.account_created_at ?? kickUser?.first_seen_at ?? null,
		live: activeSession !== null && activeSession.ended_at === null,
		pastSessions,
		kickConnected: channel !== null,
		supabaseConnected: !authBypass
	};
}

export const load: PageServerLoad = async ({ locals, parent }) => {
	const { user, channel, activeSession, authBypass } = await parent();

	let kickUser: KickUserRow | null = null;
	if (channel) {
		const { data: channelDetail } = await locals.supabase
			.from('channels')
			.select('owner_user_id')
			.eq('kick_channel_id', channel.kick_channel_id)
			.maybeSingle();

		if (channelDetail?.owner_user_id) {
			const { data } = await locals.supabase
				.from('users')
				.select('display_name, username, account_created_at, first_seen_at')
				.eq('kick_user_id', channelDetail.owner_user_id)
				.maybeSingle();
			kickUser = data;
		}
	} else {
		const identity = getKickIdentity(user);
		if (identity?.kickUserId) {
			const { data } = await locals.supabase
				.from('users')
				.select('display_name, username, account_created_at, first_seen_at')
				.eq('kick_user_id', identity.kickUserId)
				.maybeSingle();
			kickUser = data;
		}
	}

	const pastSessions = channel
		? await loadPastSessions(locals.supabase, channel.kick_channel_id)
		: [];

	const profile = buildProfileViewModel(
		resolveProfileInput(user, channel, kickUser, activeSession, pastSessions, authBypass)
	);

	return {
		profile,
		useMockFallback: authBypass && !channel,
		webhookConnected: Boolean(channel?.webhook_subscription_id)
	};
};
