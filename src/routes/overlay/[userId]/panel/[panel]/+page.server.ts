import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { isOverlayPanelId } from '$lib/overlay/panel';
import { defaultOverlayPayload, isOverlayUserId } from '$lib/overlay/session';
import { resolveOverlayStateForUser } from '$lib/server/overlay-state';
import { createSupabaseAdminClient } from '$lib/server/supabase-admin';

export const csr = true;
export const ssr = true;

export const load: PageServerLoad = async ({ params, setHeaders }) => {
	const userId = params.userId;
	const panel = params.panel;
	if (!userId || !isOverlayUserId(userId)) throw error(404, 'Unknown overlay');
	if (!panel || !isOverlayPanelId(panel)) throw error(404, 'Unknown overlay panel');

	setHeaders({ 'Cache-Control': 'no-store' });

	try {
		const initial = await resolveOverlayStateForUser(createSupabaseAdminClient(), userId);
		if (!initial) throw error(404, 'Unknown overlay');
		return { userId, panel, initial };
	} catch (err) {
		if (err && typeof err === 'object' && 'status' in err) throw err;
		return { userId, panel, initial: defaultOverlayPayload(userId) };
	}
};
