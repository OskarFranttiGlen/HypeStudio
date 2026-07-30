import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { isAuthBypassEnabled } from '$lib/server/auth-bypass';
import { endActiveSession } from '$lib/server/kick/provision';

export const POST: RequestHandler = async ({ locals }) => {
	if (isAuthBypassEnabled()) {
		return json({ ok: true, bypass: true });
	}

	const {
		data: { user }
	} = await locals.supabase.auth.getUser();
	if (!user) throw error(401, 'Unauthorized');

	const { data: channel } = await locals.supabase
		.from('channels')
		.select('kick_channel_id')
		.eq('auth_user_id', user.id)
		.maybeSingle();

	if (!channel) throw error(404, 'Channel not provisioned');

	const sessionId = await endActiveSession(locals.supabase, channel.kick_channel_id);
	return json({ ok: true, sessionId });
};
