import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/database.types';
import {
	computeWindowScore,
	DEFAULT_THRESHOLDS,
	resolveAuthorRole,
	resolveScoreState,
	type MessageWeightInput
} from '$lib/hype-engine/score';
import type { KickChatMessageEvent, KickChatSender } from '$lib/server/kick/types';

function readRecord(value: unknown): Record<string, unknown> | null {
	return value && typeof value === 'object' && !Array.isArray(value)
		? (value as Record<string, unknown>)
		: null;
}

function readString(value: unknown): string | null {
	return typeof value === 'string' && value.length > 0 ? value : null;
}

function readNumber(value: unknown): number | null {
	return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

export function parseChatMessageEvent(body: Record<string, unknown>): KickChatMessageEvent {
	const nested = readRecord(body.data) ?? body;
	const event: KickChatMessageEvent = {};
	const messageId =
		readString(nested.message_id) ?? readString(nested.id) ?? readString(body.message_id);
	if (messageId) event.message_id = messageId;
	const content = readString(nested.content) ?? readString(body.content);
	if (content) event.content = content;
	const createdAt = readString(nested.created_at) ?? readString(body.created_at);
	if (createdAt) event.created_at = createdAt;
	const broadcaster = readRecord(nested.broadcaster) ?? readRecord(body.broadcaster);
	if (broadcaster) event.broadcaster = broadcaster;
	const sender = readRecord(nested.sender) ?? readRecord(body.sender);
	if (sender) event.sender = sender as KickChatSender;
	return event;
}

function senderFlags(sender: KickChatSender | undefined): {
	isBroadcaster: boolean;
	isModerator: boolean;
	isVip: boolean;
	isSubscriber: boolean;
} {
	const badges = sender?.identity?.badges ?? [];
	const badgeTypes = badges.map((badge) => badge.type?.toLowerCase() ?? '');
	return {
		isBroadcaster: sender?.is_broadcaster === true || badgeTypes.includes('broadcaster'),
		isModerator: sender?.is_moderator === true || badgeTypes.includes('moderator'),
		isVip: sender?.is_vip === true || badgeTypes.includes('vip'),
		isSubscriber: sender?.is_subscribed === true || badgeTypes.includes('subscriber')
	};
}

export interface IngestChatResult {
	sessionId: string;
	score: number;
	state: string;
	spike: boolean;
	duplicate?: true;
}

export async function ingestChatMessage(
	admin: SupabaseClient<Database>,
	channelId: string,
	event: KickChatMessageEvent,
	raw: Record<string, unknown>
): Promise<IngestChatResult | null> {
	const content = event.content?.trim();
	const senderId = event.sender?.user_id;
	if (!content || !senderId) return null;

	const { data: session } = await admin
		.from('sessions')
		.select('id')
		.eq('channel_id', channelId)
		.is('ended_at', null)
		.order('started_at', { ascending: false })
		.limit(1)
		.maybeSingle();

	if (!session?.id) return null;

	const authorId = String(senderId);
	const username = event.sender?.username ?? `user-${authorId}`;
	const flags = senderFlags(event.sender);
	const createdAt = event.created_at ?? new Date().toISOString();

	await admin.from('users').upsert(
		{
			kick_user_id: authorId,
			username,
			display_name: username,
			is_broadcaster: flags.isBroadcaster,
			is_moderator: flags.isModerator,
			is_vip: flags.isVip,
			subscriber_tier: flags.isSubscriber ? 1 : 0,
			last_seen_at: createdAt
		},
		{ onConflict: 'kick_user_id' }
	);

	const kickMessageId = event.message_id ?? null;
	if (kickMessageId) {
		const { data: existingMessage } = await admin
			.from('messages')
			.select('id')
			.eq('session_id', session.id)
			.eq('kick_message_id', kickMessageId)
			.maybeSingle();

		if (existingMessage) {
			return { sessionId: session.id, duplicate: true, score: 0, state: 'idle', spike: false };
		}
	}

	const { error: insertError } = await admin.from('messages').insert({
		session_id: session.id,
		kick_message_id: kickMessageId,
		author_user_id: authorId,
		content,
		created_at: createdAt,
		raw: raw as Database['public']['Tables']['messages']['Insert']['raw']
	});

	if (insertError?.code === '23505') {
		return { sessionId: session.id, duplicate: true, score: 0, state: 'idle', spike: false };
	}
	if (insertError) throw insertError;

	const { data: config } = await admin
		.from('hype_config')
		.select('window_seconds, t1, t2, t3')
		.eq('session_id', session.id)
		.maybeSingle();

	const windowSeconds = config?.window_seconds ?? 30;
	const thresholds = {
		t1: Number(config?.t1 ?? DEFAULT_THRESHOLDS.t1),
		t2: Number(config?.t2 ?? DEFAULT_THRESHOLDS.t2),
		t3: Number(config?.t3 ?? DEFAULT_THRESHOLDS.t3)
	};

	const since = new Date(Date.now() - windowSeconds * 1000).toISOString();
	const { data: recentMessages } = await admin
		.from('messages')
		.select('created_at, author_user_id')
		.eq('session_id', session.id)
		.gte('created_at', since)
		.order('created_at', { ascending: true });

	const authorIds = [...new Set((recentMessages ?? []).map((row) => row.author_user_id))];
	const { data: authors } = authorIds.length
		? await admin.from('users').select('*').in('kick_user_id', authorIds)
		: { data: [] as Database['public']['Tables']['users']['Row'][] };

	const authorMap = new Map((authors ?? []).map((author) => [author.kick_user_id, author]));

	const now = new Date();
	const weightInputs: MessageWeightInput[] = (recentMessages ?? []).map((row) => {
		const user = authorMap.get(row.author_user_id);
		return {
			createdAt: new Date(row.created_at),
			now,
			windowSeconds,
			role: resolveAuthorRole({
				isBroadcaster: user?.is_broadcaster ?? false,
				isModerator: user?.is_moderator ?? false,
				isVip: user?.is_vip ?? false,
				isSubscriber: (user?.subscriber_tier ?? 0) > 0
			}),
			subscriberTier: user?.subscriber_tier ?? 0,
			isFounder: user?.is_founder ?? false,
			isVerified: user?.is_verified ?? false,
			accountCreatedAt: user?.account_created_at ? new Date(user.account_created_at) : null
		};
	});

	const score = computeWindowScore(weightInputs, now, windowSeconds);
	const state = resolveScoreState(score, thresholds);

	const { data: previousState } = await admin
		.from('hype_states')
		.select('state')
		.eq('session_id', session.id)
		.maybeSingle();

	const spike =
		(previousState?.state === 'active' || previousState?.state === 'idle') &&
		(state === 'hyped' || state === 'feral');

	await admin.from('hype_states').upsert({
		session_id: session.id,
		state,
		score,
		...(spike ? { last_spike_at: now.toISOString() } : {}),
		updated_at: now.toISOString()
	});

	await admin.from('hype_scores').insert({
		session_id: session.id,
		score,
		state,
		sampled_at: now.toISOString()
	});

	return { sessionId: session.id, score, state, spike };
}

export function resolveChannelIdFromEvent(event: KickChatMessageEvent): string | null {
	const broadcasterId = readNumber(event.broadcaster?.user_id);
	return broadcasterId ? String(broadcasterId) : null;
}
