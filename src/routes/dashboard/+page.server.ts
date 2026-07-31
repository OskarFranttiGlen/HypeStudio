import type { PageServerLoad } from './$types';
import { loadActiveSessionMetrics } from '$lib/server/session-metrics';
import { loadRecentSentiments } from '$lib/server/sentiment/load';

export const load: PageServerLoad = async ({ locals, parent, depends }) => {
	depends('dashboard:metrics');
	const { activeSession } = await parent();
	return {
		metrics: loadActiveSessionMetrics(locals.supabase, activeSession ?? null),
		sentiments: activeSession
			? loadRecentSentiments(locals.supabase, activeSession.id)
			: Promise.resolve([]),
		sessionStartedAt: activeSession?.started_at ?? null
	};
};
