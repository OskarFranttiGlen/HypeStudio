import type { PageServerLoad } from './$types';
import { loadActiveSessionMetrics, loadPastSessions } from '$lib/server/session-metrics';
import { loadRecentSentiments } from '$lib/server/sentiment/load';

export const load: PageServerLoad = async ({ locals, parent, depends }) => {
	depends('dashboard:metrics');
	const { channel, activeSession } = await parent();

	return {
		metrics: loadActiveSessionMetrics(locals.supabase, activeSession ?? null),
		pastSessions: channel
			? loadPastSessions(locals.supabase, channel.kick_channel_id)
			: Promise.resolve([]),
		sentiments: activeSession
			? loadRecentSentiments(locals.supabase, activeSession.id)
			: Promise.resolve([])
	};
};
