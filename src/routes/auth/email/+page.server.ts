import { redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { needsEmailCollection, normalizeEmailInput } from '$lib/server/auth-email';

function safeNext(raw: string | null): string {
	if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return '/dashboard';
	return raw;
}

export const load: PageServerLoad = async ({ locals, url }) => {
	const {
		data: { user }
	} = await locals.supabase.auth.getUser();

	if (!user) {
		throw redirect(303, '/');
	}

	const next = safeNext(url.searchParams.get('next'));

	if (!needsEmailCollection(user)) {
		throw redirect(303, next);
	}

	return { next };
};

export const actions: Actions = {
	submit: async ({ request, locals }) => {
		const body = await request.formData();
		const email = normalizeEmailInput(String(body.get('email') ?? ''));

		if (!email) {
			return { ok: false as const, error: 'Enter a valid email address.', sent: false };
		}

		const { error } = await locals.supabase.auth.updateUser({ email });

		if (error) {
			return { ok: false as const, error: error.message, sent: false };
		}

		return { ok: true as const, error: null, sent: true };
	}
};
