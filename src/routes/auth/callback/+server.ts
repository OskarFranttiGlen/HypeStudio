import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { handleAuthCallback } from '$lib/server/auth-callback';

/** OAuth callback — exchange code, set cookies, redirect immediately. */
export const GET: RequestHandler = async (event) => {
	const waitUntil = event.platform?.context?.waitUntil;
	await handleAuthCallback({
		url: event.url,
		supabase: event.locals.supabase,
		...(waitUntil ? { waitUntil } : {})
	});
	redirect(303, '/');
};
