/**
 * Session VOD persistence hook.
 *
 * Kick Dev Public API (api.kick.com) has no VOD listing endpoint as of v1.
 * We best-effort fetch channel videos from kick.com `/api/v2/channels/{slug}/videos`
 * immediately after session end. When Kick has not published the VOD yet, we store null
 * and clip links fall back to timestamp-only export until a later backfill is added.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/database.types';
import { resolveKickSessionVodUrl } from '$lib/kick/vod-link';
import { fetchKickChannelVideos } from '$lib/server/kick/client';

export interface SessionVodContext {
	sessionId: string;
	channelSlug: string;
	sessionStartedAt: string;
}

export async function setSessionVodUrl(
	supabase: SupabaseClient<Database>,
	sessionId: string,
	vodUrl: string | null
): Promise<void> {
	const { error } = await supabase.from('sessions').update({ vod_url: vodUrl }).eq('id', sessionId);
	if (error) throw error;
}

export async function resolveSessionVodUrl(
	channelSlug: string,
	sessionStartedAt: string
): Promise<string | null> {
	try {
		const videos = await fetchKickChannelVideos(channelSlug);
		return resolveKickSessionVodUrl(videos, channelSlug, sessionStartedAt);
	} catch {
		return null;
	}
}

export async function resolveAndStoreSessionVodUrl(
	supabase: SupabaseClient<Database>,
	context: SessionVodContext
): Promise<string | null> {
	const vodUrl = await resolveSessionVodUrl(context.channelSlug, context.sessionStartedAt);
	await setSessionVodUrl(supabase, context.sessionId, vodUrl);
	return vodUrl;
}
