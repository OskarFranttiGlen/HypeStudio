import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
import { createDefaultConfig } from '$lib/components/dashboard/studio-config';
import { buildOverlayUrl } from '$lib/overlay/params';
import { DEV_OVERLAY_USER_ID } from '$lib/overlay/session';
import { needsEmailCollection } from '$lib/server/auth-email';
import { createDevBypassUser, isAuthBypassEnabled } from '$lib/server/auth-bypass';
import { getPublicAppUrl } from '$lib/server/env';
import { loadHypeConfigPayload } from '$lib/server/hype-config';
import { loadSessionMessageCount } from '$lib/server/session-header-stats';
import { loadStudioSettings, mergeStudioConfigWithSession } from '$lib/server/studio-settings';

export const load: LayoutServerLoad = async ({ locals, url, depends, untrack }) => {
	depends('dashboard:shell');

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
			hypeState: null,
			studioConfig: createDefaultConfig(),
			overlayUrl: buildOverlayUrl(base, DEV_OVERLAY_USER_ID, defaults),
			overlayUserId: DEV_OVERLAY_USER_ID,
			provisionError,
			authBypass: true,
			messageCount: null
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

	const [hypeStateResult, storedStudio, sessionPayload, messageCount] = await Promise.all([
		activeSession
			? locals.supabase
					.from('hype_states')
					.select('state, score, updated_at')
					.eq('session_id', activeSession.id)
					.maybeSingle()
			: Promise.resolve({ data: null }),
		loadStudioSettings(locals.supabase, resolvedUser.id),
		activeSession
			? loadHypeConfigPayload(locals.supabase, activeSession.id)
			: Promise.resolve(null),
		loadSessionMessageCount(locals.supabase, activeSession?.id ?? null)
	]);

	const studioConfig = mergeStudioConfigWithSession(
		storedStudio ?? createDefaultConfig(),
		sessionPayload
	);

	return {
		user: resolvedUser,
		channel,
		activeSession,
		hypeState: hypeStateResult.data,
		studioConfig,
		overlayUrl: buildOverlayUrl(base, resolvedUser.id, defaults),
		overlayUserId: resolvedUser.id,
		provisionError,
		authBypass: false,
		messageCount
	};
};
