import { redirect } from '@sveltejs/kit';
import { env } from '$env/dynamic/public';
import type { PageServerLoad, Actions } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	return {
		session: locals.session,
		user: locals.user
	};
};

export const actions: Actions = {
	signIn: async ({ locals, request }) => {
		const body = await request.formData();
		const fallback = `${env.PUBLIC_APP_URL ?? 'http://localhost:5173'}/auth/callback`;
		const redirectTo = (body.get('redirectTo') as string) || fallback;
		const scope = body.get('scope') as string | null;

		const { data, error } = await locals.supabase.auth.signInWithOAuth({
			// Supabase custom providers use the `custom:` prefix (lowercase).
			// Identifier matches the dashboard: CUSTOM:KICK → 'custom:kick'.
			provider: 'custom:kick',
			options: {
				redirectTo,
				// Pass-through query params if your custom provider needs them.
				...(scope ? { queryParams: { scope } } : {})
			}
		});

		if (error) {
			return { ok: false as const, error: error.message, url: null };
		}
		// signInWithOAuth returns an authorization URL — client redirects to it.
		return { ok: true as const, error: null, url: data.url };
	},

	signOut: async ({ locals }) => {
		await locals.supabase.auth.signOut();
		throw redirect(303, '/test');
	}
};
