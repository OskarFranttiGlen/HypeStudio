import type { PageServerLoad } from './$types';
import { loadActiveSessionMetrics } from '$lib/server/session-metrics';

export const load: PageServerLoad = async ({ locals, parent, depends }) => {
	depends('dashboard:metrics');
	const { activeSession } = await parent();
	return {
		/** Used by dashboard header clipsReady while Overview is active. */
		metrics: loadActiveSessionMetrics(locals.supabase, activeSession ?? null)
	};
};
