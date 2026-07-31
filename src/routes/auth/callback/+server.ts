import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { handleAuthCallback } from '$lib/server/auth-callback';

/** OAuth callback — exchange code and set session cookies before redirect. */
export const GET: RequestHandler = async ({ url, locals }) => {
	await handleAuthCallback({ url, supabase: locals.supabase });
	redirect(303, '/');
};
