import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/database.types';
import { ingestChatMessage, parseChatMessageEvent } from '$lib/server/chat-ingest';
import { startSessionForChannel } from '$lib/server/kick/provision';

const ADMIN_SIM_SENDER_ID = 900_000_001;

export interface SimulateChatInput {
	authUserId: string;
	content: string;
}

export type SimulateChatResult =
	| {
			ok: true;
			sessionId: string;
			score: number;
			state: string;
			spike: boolean;
			duplicate?: true;
			sessionStarted: boolean;
	  }
	| { ok: false; error: 'channel_not_found' | 'ingest_failed' | 'no_active_session' };

export async function simulateChatForUser(
	admin: SupabaseClient<Database>,
	input: SimulateChatInput
): Promise<SimulateChatResult> {
	const content = input.content.trim();
	if (!content) return { ok: false, error: 'ingest_failed' };

	const { data: channel } = await admin
		.from('channels')
		.select('kick_channel_id, username')
		.eq('auth_user_id', input.authUserId)
		.maybeSingle();

	if (!channel) return { ok: false, error: 'channel_not_found' };

	const { data: existingSession } = await admin
		.from('sessions')
		.select('id')
		.eq('channel_id', channel.kick_channel_id)
		.is('ended_at', null)
		.maybeSingle();

	await startSessionForChannel(admin, channel.kick_channel_id);
	const sessionStarted = !existingSession?.id;

	const broadcasterId = Number(channel.kick_channel_id);
	if (!Number.isFinite(broadcasterId)) return { ok: false, error: 'ingest_failed' };

	const rawBody = {
		adminSimulate: true,
		authUserId: input.authUserId,
		data: {
			message_id: `admin-sim-${crypto.randomUUID()}`,
			content,
			created_at: new Date().toISOString(),
			broadcaster: { user_id: broadcasterId },
			sender: { user_id: ADMIN_SIM_SENDER_ID, username: 'admin-sim' }
		}
	};

	const event = parseChatMessageEvent(rawBody);
	const result = await ingestChatMessage(admin, channel.kick_channel_id, event, rawBody);
	if (!result) return { ok: false, error: 'no_active_session' };

	return {
		ok: true,
		sessionId: result.sessionId,
		score: result.score,
		state: result.state,
		spike: result.spike,
		...(result.duplicate ? { duplicate: true } : {}),
		sessionStarted
	};
}
