import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

/**
 * OAuth callback. Supabase redirects here with `?code=...`.
 * Exchange the code for a session, then bounce to /test.
 */
export const load: PageServerLoad = async ({ url, locals }) => {
	const code = url.searchParams.get('code');
	const next = url.searchParams.get('next') ?? '/test';
	const errorDescription =
		url.searchParams.get('error_description') ?? url.searchParams.get('error');

	if (errorDescription) {
		throw redirect(303, `/test?error=${encodeURIComponent(errorDescription)}`);
	}

	if (code) {
		const { error } = await locals.supabase.auth.exchangeCodeForSession(code);
		if (error) {
			throw redirect(303, `/test?error=${encodeURIComponent(error.message)}`);
		}
	}

	throw redirect(303, next);
};
