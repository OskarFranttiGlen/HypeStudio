import { redirect } from '@sveltejs/kit';
import { env } from '$env/dynamic/public';
import { resolveKickOAuthScopes } from '$lib/kick-oauth';
import { isAuthBypassEnabled } from '$lib/server/auth-bypass';
import { safeNextPath } from '$lib/server/safe-next-path';
import type { PageServerLoad, Actions } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	const next = safeNextPath(url.searchParams.get('next'));
	const {
		data: { user }
	} = await locals.supabase.auth.getUser();

	if (next && user) throw redirect(303, next);

	return {
		session: user ? locals.session : null,
		user,
		authError: url.searchParams.get('error'),
		authBypass: isAuthBypassEnabled(),
		next
	};
};

export const actions: Actions = {
	signIn: async ({ locals, request }) => {
		const body = await request.formData();
		const fallback = `${env.PUBLIC_APP_URL?.replace(/\/$/, '') || 'https://hypestudio.vercel.app'}/auth/callback?next=/dashboard`;
		const redirectTo = (body.get('redirectTo') as string) || fallback;
		const scope = resolveKickOAuthScopes(body.get('scope') as string | null);

		try {
			const { data, error } = await locals.supabase.auth.signInWithOAuth({
				provider: 'custom:kick',
				options: {
					redirectTo,
					queryParams: { scope }
				}
			});

			if (error) {
				return { ok: false as const, error: error.message, url: null };
			}
			return { ok: true as const, error: null, url: data.url };
		} catch (err) {
			const message = err instanceof Error ? err.message : 'Sign-in failed';
			console.error('signInWithOAuth failed', message);
			return { ok: false as const, error: message, url: null };
		}
	}
};
