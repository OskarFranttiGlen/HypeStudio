import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { needsEmailCollection } from '$lib/server/auth-email';
import { formatKickOAuthError } from '$lib/kick-oauth';
import { getProviderAccessToken } from '$lib/server/kick/identity';
import { provisionStreamerFromAuth } from '$lib/server/kick/provision';
import { createSupabaseAdminClient } from '$lib/server/supabase-admin';

/**
 * OAuth callback. Supabase redirects here with `?code=...`.
 * Exchange the code, provision Kick channel/session, then go to dashboard.
 */
export const load: PageServerLoad = async ({ url, locals }) => {
	const code = url.searchParams.get('code');
	const next = url.searchParams.get('next') ?? '/dashboard';
	const errorDescription =
		url.searchParams.get('error_description') ?? url.searchParams.get('error');

	if (errorDescription) {
		throw redirect(
			303,
			`/?error=${encodeURIComponent(formatKickOAuthError(errorDescription, url.origin))}`
		);
	}

	if (code) {
		const { error } = await locals.supabase.auth.exchangeCodeForSession(code);
		if (error) {
			throw redirect(303, `/?error=${encodeURIComponent(error.message)}`);
		}
	}

	const {
		data: { user }
	} = await locals.supabase.auth.getUser();

	if (user) {
		const {
			data: { session }
		} = await locals.supabase.auth.getSession();
		const accessToken = getProviderAccessToken(session);
		try {
			const admin = createSupabaseAdminClient();
			await provisionStreamerFromAuth(admin, user, accessToken);
		} catch (provisionError) {
			const message =
				provisionError instanceof Error ? provisionError.message : 'Provisioning failed';
			throw redirect(303, `${next}?error=${encodeURIComponent(message)}`);
		}

		const {
			data: { user: freshUser }
		} = await locals.supabase.auth.getUser();

		if (freshUser && needsEmailCollection(freshUser)) {
			throw redirect(303, `/auth/email?next=${encodeURIComponent(next)}`);
		}
	} else if (code) {
		throw redirect(
			303,
			`/?error=${encodeURIComponent('No session after sign-in. Check Supabase redirect URLs.')}`
		);
	}

	throw redirect(303, next);
};
