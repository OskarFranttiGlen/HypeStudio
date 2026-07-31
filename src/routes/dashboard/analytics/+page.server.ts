import type { PageServerLoad } from './$types';
import { loadActiveSessionMetrics, loadPastSessions } from '$lib/server/session-metrics';
import { loadRecentSentiments } from '$lib/server/sentiment/load';

export const load: PageServerLoad = async ({ locals, parent, depends }) => {
	depends('dashboard:metrics');
	const { channel, activeSession } = await parent();

	const [metrics, pastSessions, sentiments] = await Promise.all([
		loadActiveSessionMetrics(locals.supabase, activeSession ?? null),
		channel ? loadPastSessions(locals.supabase, channel.kick_channel_id) : Promise.resolve([]),
		activeSession ? loadRecentSentiments(locals.supabase, activeSession.id) : Promise.resolve([])
	]);

	return { metrics, pastSessions, sentiments };
};
