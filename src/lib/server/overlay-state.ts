import type { SupabaseClient } from '@supabase/supabase-js';
import type { HypeState } from '$lib/components/dashboard/studio-config';
import {
	defaultOverlayPayload,
	isDevOverlayUser,
	isOverlayUserId,
	type OverlayStatePayload
} from '$lib/overlay/session';

export async function resolveOverlayStateForUser(
	supabase: SupabaseClient,
	userId: string
): Promise<OverlayStatePayload | null> {
	if (!isOverlayUserId(userId)) return null;
	if (isDevOverlayUser(userId)) return defaultOverlayPayload(userId);

	const { data: channel } = await supabase
		.from('channels')
		.select('kick_channel_id')
		.eq('auth_user_id', userId)
		.maybeSingle();

	if (!channel) return defaultOverlayPayload(userId);

	const { data: activeSession } = await supabase
		.from('sessions')
		.select('id')
		.eq('channel_id', channel.kick_channel_id)
		.is('ended_at', null)
		.order('started_at', { ascending: false })
		.limit(1)
		.maybeSingle();

	if (!activeSession) return defaultOverlayPayload(userId);

	const { data: hypeState } = await supabase
		.from('hype_states')
		.select('state, score')
		.eq('session_id', activeSession.id)
		.maybeSingle();

	return {
		userId,
		sessionId: activeSession.id,
		state: (hypeState?.state as HypeState | undefined) ?? 'idle',
		score: Number(hypeState?.score ?? 0),
		live: true,
		preview: false
	};
}
