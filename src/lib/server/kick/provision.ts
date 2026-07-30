import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/database.types';
import { encryptToken } from '$lib/server/crypto/token-cipher';
import {
	fetchKickChannel,
	fetchKickCurrentUser,
	fetchKickLivestreams,
	listKickEventSubscriptions,
	subscribeKickChatEvents
} from '$lib/server/kick/client';
import { getKickIdentity } from '$lib/server/kick/identity';
import type { KickChannel, KickUser } from '$lib/server/kick/types';
import type { User } from '@supabase/supabase-js';

export interface ProvisionResult {
	kickUserId: string;
	channelId: string;
	channelSlug: string;
	activeSessionId: string | null;
	webhookSubscriptionId: string | null;
}

export async function provisionStreamerFromAuth(
	supabase: SupabaseClient<Database>,
	user: User,
	accessToken: string | null
): Promise<ProvisionResult> {
	const identity = getKickIdentity(user);
	if (!identity) throw new Error('Kick identity missing on auth user');

	let kickUser: KickUser = {
		user_id: Number(identity.kickUserId),
		name: identity.displayName ?? identity.username ?? 'Streamer',
		...(identity.avatarUrl ? { profile_picture: identity.avatarUrl } : {})
	};
	let channel: KickChannel = {
		broadcaster_user_id: Number(identity.kickUserId),
		slug: identity.username ?? `user-${identity.kickUserId}`
	};

	if (accessToken) {
		try {
			kickUser = await fetchKickCurrentUser(accessToken);
			channel = await fetchKickChannel(accessToken);
		} catch {
			// Fall back to Supabase identity metadata when Kick API is unavailable locally.
		}
	}

	const kickUserId = String(kickUser.user_id);
	const channelId = String(channel.broadcaster_user_id ?? kickUser.user_id);
	const channelSlug = channel.slug ?? identity.username ?? channelId;

	await supabase.from('users').upsert(
		{
			kick_user_id: kickUserId,
			username: channelSlug,
			display_name: kickUser.name,
			avatar_url: kickUser.profile_picture ?? null,
			is_broadcaster: true,
			last_seen_at: new Date().toISOString()
		},
		{ onConflict: 'kick_user_id' }
	);

	const { data: channelRow, error: channelError } = await supabase
		.from('channels')
		.upsert(
			{
				kick_channel_id: channelId,
				owner_user_id: kickUserId,
				username: channelSlug,
				auth_user_id: user.id,
				kick_access_token: accessToken ? encryptToken(accessToken) : null
			},
			{ onConflict: 'kick_channel_id' }
		)
		.select('kick_channel_id, webhook_subscription_id')
		.single();

	if (channelError) throw channelError;

	let webhookSubscriptionId = channelRow.webhook_subscription_id;
	if (accessToken && !webhookSubscriptionId) {
		try {
			const existing = await listKickEventSubscriptions(accessToken, Number(channelId));
			const chatSub = existing.find(
				(sub) => sub.name === 'chat.message.sent' || sub.event === 'chat.message.sent'
			);
			if (chatSub?.subscription_id ?? chatSub?.id) {
				webhookSubscriptionId = chatSub.subscription_id ?? chatSub.id ?? null;
			} else {
				const created = await subscribeKickChatEvents(accessToken, Number(channelId));
				const createdSub = created.find(
					(sub) => sub.name === 'chat.message.sent' || sub.event === 'chat.message.sent'
				);
				webhookSubscriptionId = createdSub?.subscription_id ?? createdSub?.id ?? null;
			}
			if (webhookSubscriptionId) {
				await supabase
					.from('channels')
					.update({ webhook_subscription_id: webhookSubscriptionId })
					.eq('kick_channel_id', channelId);
			}
		} catch {
			// Webhook subscription requires public URL + events:subscribe scope.
		}
	}

	const activeSessionId = await ensureActiveSession(
		supabase,
		channelId,
		accessToken,
		Number(channelId)
	);

	return {
		kickUserId,
		channelId,
		channelSlug,
		activeSessionId,
		webhookSubscriptionId
	};
}

export async function ensureActiveSession(
	supabase: SupabaseClient<Database>,
	channelId: string,
	accessToken: string | null,
	broadcasterUserId: number
): Promise<string | null> {
	const { data: existing } = await supabase
		.from('sessions')
		.select('id')
		.eq('channel_id', channelId)
		.is('ended_at', null)
		.order('started_at', { ascending: false })
		.limit(1)
		.maybeSingle();

	if (existing?.id) return existing.id;

	let startedAt = new Date().toISOString();
	if (accessToken) {
		try {
			const livestreams = await fetchKickLivestreams(accessToken, broadcasterUserId);
			const live = livestreams[0];
			if (!live) return null;
			startedAt = live.started_at ?? startedAt;
		} catch {
			// If live lookup fails, allow manual session start via API.
			return null;
		}
	} else {
		return null;
	}

	const { data: created, error } = await supabase
		.from('sessions')
		.insert({ channel_id: channelId, started_at: startedAt })
		.select('id')
		.single();

	if (error) throw error;

	await supabase.from('hype_config').upsert({ session_id: created.id });
	await supabase.from('hype_states').upsert({
		session_id: created.id,
		state: 'idle',
		score: 0
	});

	return created.id;
}

export async function startSessionForChannel(
	supabase: SupabaseClient<Database>,
	channelId: string
): Promise<string> {
	const active = await ensureActiveSession(supabase, channelId, null, Number(channelId));
	if (active) return active;

	const startedAt = new Date().toISOString();
	const { data: created, error } = await supabase
		.from('sessions')
		.insert({ channel_id: channelId, started_at: startedAt })
		.select('id')
		.single();

	if (error) throw error;

	await supabase.from('hype_config').upsert({ session_id: created.id });
	await supabase.from('hype_states').upsert({
		session_id: created.id,
		state: 'idle',
		score: 0
	});

	return created.id;
}

export async function endActiveSession(
	supabase: SupabaseClient<Database>,
	channelId: string
): Promise<string | null> {
	const { data: active } = await supabase
		.from('sessions')
		.select('id')
		.eq('channel_id', channelId)
		.is('ended_at', null)
		.order('started_at', { ascending: false })
		.limit(1)
		.maybeSingle();

	if (!active?.id) return null;

	await supabase
		.from('sessions')
		.update({ ended_at: new Date().toISOString() })
		.eq('id', active.id);

	return active.id;
}
