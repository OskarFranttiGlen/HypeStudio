import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
import { buildOverlayUrl } from '$lib/overlay/params';
import { DEV_OVERLAY_USER_ID } from '$lib/overlay/session';
import { createDevBypassUser, isAuthBypassEnabled } from '$lib/server/auth-bypass';
import { getPublicAppUrl } from '$lib/server/env';
import { loadActiveSessionMetrics } from '$lib/server/session-metrics';
import { createDefaultConfig } from '$lib/components/dashboard/studio-config';
import { loadHypeConfigPayload } from '$lib/server/hype-config';
import { loadStudioSettings, mergeStudioConfigWithSession } from '$lib/server/studio-settings';

export const load: LayoutServerLoad = async ({ locals, url }) => {
	const authBypass = isAuthBypassEnabled();
	const {
		data: { user }
	} = await locals.supabase.auth.getUser();

	if (!user && !authBypass) {
		throw redirect(303, `/?next=${encodeURIComponent(url.pathname)}`);
	}

	const defaults = createDefaultConfig().overlay;
	const base = getPublicAppUrl();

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
			provisionError: null,
			authBypass: true,
			metrics: null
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

	const { data: hypeState } = activeSession
		? await locals.supabase
				.from('hype_states')
				.select('state, score, updated_at')
				.eq('session_id', activeSession.id)
				.maybeSingle()
		: { data: null };

	const metrics = await loadActiveSessionMetrics(locals.supabase, activeSession ?? null);

	const storedStudio =
		(await loadStudioSettings(locals.supabase, resolvedUser.id)) ?? createDefaultConfig();
	const sessionPayload = activeSession
		? await loadHypeConfigPayload(locals.supabase, activeSession.id)
		: null;
	const studioConfig = mergeStudioConfigWithSession(storedStudio, sessionPayload);

	return {
		user: resolvedUser,
		channel,
		activeSession,
		hypeState,
		studioConfig,
		overlayUrl: buildOverlayUrl(base, resolvedUser.id, defaults),
		overlayUserId: resolvedUser.id,
		provisionError: url.searchParams.get('error'),
		authBypass: false,
		metrics
	};
};
