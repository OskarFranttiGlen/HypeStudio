import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { isOverlayUserId } from '$lib/overlay/session';
import { resolveOverlayStateForUser } from '$lib/server/overlay-state';
import { createSupabaseAdminClient } from '$lib/server/supabase-admin';
import { defaultOverlayPayload } from '$lib/overlay/session';

export const csr = true;
export const ssr = true;

export const load: PageServerLoad = async ({ params, setHeaders }) => {
	const userId = params.userId;
	if (!userId || !isOverlayUserId(userId)) throw error(404, 'Unknown overlay');

	setHeaders({ 'Cache-Control': 'no-store' });

	try {
		const initial = await resolveOverlayStateForUser(createSupabaseAdminClient(), userId);
		if (!initial) throw error(404, 'Unknown overlay');
		return { userId, initial };
	} catch (err) {
		if (err && typeof err === 'object' && 'status' in err) throw err;
		return { userId, initial: defaultOverlayPayload(userId) };
	}
};
