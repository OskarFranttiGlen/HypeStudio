import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/database.types';
import { recomputeSessionHype } from '$lib/server/hype-recompute';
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

	const hype = await recomputeSessionHype(admin, session.id, new Date(createdAt));
	return {
		sessionId: hype.sessionId,
		score: hype.score,
		state: hype.state,
		spike: hype.spike
	};
}

export function resolveChannelIdFromEvent(event: KickChatMessageEvent): string | null {
	const broadcasterId = readNumber(event.broadcaster?.user_id);
	return broadcasterId ? String(broadcasterId) : null;
}
