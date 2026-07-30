import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { resolveOverlayStateForUser } from '$lib/server/overlay-state';
import { createSupabaseAdminClient } from '$lib/server/supabase-admin';
import { isOverlayUserId } from '$lib/overlay/session';

export const GET: RequestHandler = async ({ params }) => {
	const userId = params.userId;
	if (!userId || !isOverlayUserId(userId)) throw error(404, 'Unknown overlay');

	try {
		const state = await resolveOverlayStateForUser(createSupabaseAdminClient(), userId);
		if (!state) throw error(404, 'Unknown overlay');
		return json(state, {
			headers: { 'Cache-Control': 'no-store' }
		});
	} catch (err) {
		if (err && typeof err === 'object' && 'status' in err) throw err;
		// Missing env / DB — still serve preview idle for valid UUID (OBS stays green)
		return json(
			{ userId, state: 'idle', score: 0, live: false, preview: true },
			{ headers: { 'Cache-Control': 'no-store' } }
		);
	}
};
