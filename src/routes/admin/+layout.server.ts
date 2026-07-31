import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
import { DEV_OVERLAY_USER_ID } from '$lib/overlay/session';
import { isAdminUser } from '$lib/server/admin-auth';
import { isAuthBypassEnabled } from '$lib/server/auth-bypass';

export const load: LayoutServerLoad = async ({ locals, url, untrack }) => {
	if (isAuthBypassEnabled() && isAdminUser(DEV_OVERLAY_USER_ID)) {
		return { user: { id: DEV_OVERLAY_USER_ID, email: 'dev@local' } };
	}

	const {
		data: { user }
	} = await locals.supabase.auth.getUser();

	if (!user) {
		const next = untrack(() => url.pathname);
		throw redirect(303, `/?next=${encodeURIComponent(next)}`);
	}

	if (!isAdminUser(user.id)) {
		throw redirect(303, '/dashboard');
	}

	return { user: { id: user.id, email: user.email ?? null } };
};
