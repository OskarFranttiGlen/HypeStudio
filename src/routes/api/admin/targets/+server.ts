import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { assertAdminUser } from '$lib/server/admin-auth';
import { listAdminSimulateTargets } from '$lib/server/admin-targets';
import { createSupabaseAdminClient } from '$lib/server/supabase-admin';

export const GET: RequestHandler = async ({ locals, url }) => {
	const {
		data: { user }
	} = await locals.supabase.auth.getUser();
	assertAdminUser(user);

	const q = url.searchParams.get('q')?.trim().toLowerCase() ?? '';

	try {
		const admin = createSupabaseAdminClient();
		let targets = await listAdminSimulateTargets(admin);

		if (q) {
			targets = targets.filter(
				(target) =>
					target.username.toLowerCase().includes(q) ||
					target.authUserId.toLowerCase().includes(q) ||
					target.channelId.toLowerCase().includes(q)
			);
		}

		return json({ targets });
	} catch (err) {
		const message = err instanceof Error ? err.message : 'targets_unavailable';
		console.error('admin targets API failed', message);
		return json({ targets: [], error: message }, { status: 503 });
	}
};
