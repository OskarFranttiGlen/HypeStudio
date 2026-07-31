import type { PageServerLoad } from './$types';
import { loadActiveSessionMetrics } from '$lib/server/session-metrics';

export const load: PageServerLoad = async ({ locals, parent, depends }) => {
	depends('dashboard:metrics');
	const { activeSession } = await parent();
	return {
		metrics: await loadActiveSessionMetrics(locals.supabase, activeSession ?? null)
	};
};
