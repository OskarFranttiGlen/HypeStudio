import type { PageServerLoad } from './$types';
import { loadPastSessions } from '$lib/server/session-metrics';

export const load: PageServerLoad = async ({ locals, parent }) => {
	const { channel } = await parent();
	const pastSessions = channel
		? await loadPastSessions(locals.supabase, channel.kick_channel_id)
		: [];
	return { pastSessions };
};
