import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
import {
	createDevBypassUser,
	DEV_BYPASS_OVERLAY_SESSION_ID,
	isAuthBypassEnabled
} from '$lib/server/auth-bypass';
import { getPublicAppUrl } from '$lib/server/env';

export const load: LayoutServerLoad = async ({ locals, url }) => {
	const authBypass = isAuthBypassEnabled();
	const {
		data: { user }
	} = await locals.supabase.auth.getUser();

	if (!user && !authBypass) {
		throw redirect(303, `/?next=${encodeURIComponent(url.pathname)}`);
	}

	if (authBypass && !user) {
		return {
			user: createDevBypassUser(),
			channel: null,
			activeSession: null,
			hypeState: null,
			overlayUrl: `${getPublicAppUrl()}/overlay/${DEV_BYPASS_OVERLAY_SESSION_ID}`,
			provisionError: null,
			authBypass: true
		};
	}

	const resolvedUser = user!;

	const { data: channel } = await locals.supabase
		.from('channels')
		.select('kick_channel_id, username, webhook_subscription_id')
		.eq('auth_user_id', resolvedUser.id)
		.maybeSingle();

	const { data: activeSession } = channel
		? await locals.supabase
				.from('sessions')
				.select('id, overlay_session_id, started_at, ended_at')
				.eq('channel_id', channel.kick_channel_id)
				.is('ended_at', null)
				.order('started_at', { ascending: false })
				.limit(1)
				.maybeSingle()
		: { data: null };

	const { data: hypeState } = activeSession
		? await locals.supabase
				.from('hype_states')
				.select('state, score, updated_at')
				.eq('session_id', activeSession.id)
				.maybeSingle()
		: { data: null };

	return {
		user: resolvedUser,
		channel,
		activeSession,
		hypeState,
		overlayUrl: activeSession
			? `${getPublicAppUrl()}/overlay/${activeSession.overlay_session_id}`
			: null,
		provisionError: url.searchParams.get('error'),
		authBypass: false
	};
};
