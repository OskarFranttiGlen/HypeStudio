import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { loadDashboardShellExtras } from '$lib/server/dashboard-shell';

export const GET: RequestHandler = async ({ locals }) => {
	const {
		data: { user }
	} = await locals.supabase.auth.getUser();

	if (!user) {
		return json({ error: 'Unauthorized' }, { status: 401 });
	}

	const { data: channel } = await locals.supabase
		.from('channels')
		.select('kick_channel_id')
		.eq('auth_user_id', user.id)
		.maybeSingle();

	const { data: activeSession } = channel
		? await locals.supabase
				.from('sessions')
				.select('id')
				.eq('channel_id', channel.kick_channel_id)
				.is('ended_at', null)
				.order('started_at', { ascending: false })
				.limit(1)
				.maybeSingle()
		: { data: null };

	const shell = await loadDashboardShellExtras(locals.supabase, user.id, activeSession);

	return json(shell);
};
