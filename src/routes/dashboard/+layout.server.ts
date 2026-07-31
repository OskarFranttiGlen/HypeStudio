import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
import { createDefaultConfig } from '$lib/components/dashboard/studio-config';
import { buildOverlayUrl } from '$lib/overlay/params';
import { DEV_OVERLAY_USER_ID } from '$lib/overlay/session';
import { needsEmailCollection } from '$lib/server/auth-email';
import { createDevBypassUser, isAuthBypassEnabled } from '$lib/server/auth-bypass';
import { getPublicAppUrl } from '$lib/server/env';

/** Shell-only layout load — keep fast so tab switches stay snappy. */
export const load: LayoutServerLoad = async ({ locals, url, depends, untrack }) => {
	depends('dashboard:shell');
	depends('dashboard:session');

	const authBypass = isAuthBypassEnabled();
	const {
		data: { user }
	} = await locals.supabase.auth.getUser();

	if (!user && !authBypass) {
		const next = untrack(() => url.pathname);
		throw redirect(303, `/?next=${encodeURIComponent(next)}`);
	}

	if (user && needsEmailCollection(user)) {
		const next = untrack(() => url.pathname);
		throw redirect(303, `/auth/email?next=${encodeURIComponent(next)}`);
	}

	const defaults = createDefaultConfig().overlay;
	const base = getPublicAppUrl();
	const provisionError = url.searchParams.get('error');

	if (authBypass && !user) {
		const bypassUser = createDevBypassUser();
		return {
			user: bypassUser,
			channel: null,
			activeSession: null,
			overlayUrl: buildOverlayUrl(base, DEV_OVERLAY_USER_ID, defaults),
			overlayUserId: DEV_OVERLAY_USER_ID,
			provisionError,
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
				.select('id, overlay_session_id, started_at, ended_at, vod_url')
				.eq('channel_id', channel.kick_channel_id)
				.is('ended_at', null)
				.order('started_at', { ascending: false })
				.limit(1)
				.maybeSingle()
		: { data: null };

	return {
		user: resolvedUser,
		channel,
		activeSession,
		overlayUrl: buildOverlayUrl(base, resolvedUser.id, defaults),
		overlayUserId: resolvedUser.id,
		provisionError,
		authBypass: false
	};
};
