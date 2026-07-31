import { redirect } from '@sveltejs/kit';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/database.types';
import { needsEmailCollection } from '$lib/server/auth-email';
import { formatKickOAuthError } from '$lib/kick-oauth';
import { getProviderAccessToken } from '$lib/server/kick/identity';
import { provisionStreamerFromAuth } from '$lib/server/kick/provision';
import { safeNextPath } from '$lib/server/safe-next-path';
import { createSupabaseAdminClient } from '$lib/server/supabase-admin';

export interface AuthCallbackInput {
	url: URL;
	supabase: SupabaseClient<Database>;
}

export async function handleAuthCallback(input: AuthCallbackInput): Promise<never> {
	const code = input.url.searchParams.get('code');
	const next = safeNextPath(input.url.searchParams.get('next')) ?? '/dashboard';
	const errorDescription =
		input.url.searchParams.get('error_description') ?? input.url.searchParams.get('error');

	if (errorDescription) {
		throw redirect(
			303,
			`/?error=${encodeURIComponent(formatKickOAuthError(errorDescription, input.url.origin))}`
		);
	}

	if (code) {
		const { error } = await input.supabase.auth.exchangeCodeForSession(code);
		if (error) {
			throw redirect(303, `/?error=${encodeURIComponent(error.message)}`);
		}
	}

	const {
		data: { user }
	} = await input.supabase.auth.getUser();

	if (!user) {
		if (code) {
			throw redirect(
				303,
				`/?error=${encodeURIComponent('No session after sign-in. Check Supabase redirect URLs.')}`
			);
		}
		throw redirect(303, '/');
	}

	const {
		data: { session }
	} = await input.supabase.auth.getSession();
	const accessToken = getProviderAccessToken(session);

	try {
		await provisionStreamerFromAuth(createSupabaseAdminClient(), user, accessToken);
	} catch (provisionError) {
		const message =
			provisionError instanceof Error ? provisionError.message : 'Provisioning failed';
		console.error('auth callback provision failed', message);
	}

	const {
		data: { user: freshUser }
	} = await input.supabase.auth.getUser();

	if (freshUser && needsEmailCollection(freshUser)) {
		throw redirect(303, `/auth/email?next=${encodeURIComponent(next)}`);
	}

	throw redirect(303, next);
}
