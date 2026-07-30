import type { PageServerLoad } from './$types';
import { loadPastSessions } from '$lib/server/session-metrics';
import { loadRecentSentiments } from '$lib/server/sentiment/load';

export const load: PageServerLoad = async ({ locals, parent }) => {
	const { channel, activeSession } = await parent();
	const pastSessions = channel
		? await loadPastSessions(locals.supabase, channel.kick_channel_id)
		: [];
	const sentiments = activeSession
		? await loadRecentSentiments(locals.supabase, activeSession.id)
		: [];
	return { pastSessions, sentiments };
};
