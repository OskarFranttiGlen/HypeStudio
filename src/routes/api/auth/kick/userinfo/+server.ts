import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { fetchKickCurrentUser } from '$lib/server/kick/client';
import { kickUserToOidcUserInfo, readBearerToken } from '$lib/server/kick/userinfo';

/**
 * Supabase custom OAuth userinfo shim.
 * Kick has no OIDC userinfo endpoint; Supabase requires a `sub` claim.
 */
export const GET: RequestHandler = async ({ request }) => {
	const accessToken = readBearerToken(request.headers.get('Authorization'));
	if (!accessToken) {
		return json({ error: 'missing bearer token' }, { status: 401 });
	}

	try {
		const kickUser = await fetchKickCurrentUser(accessToken);
		return json(kickUserToOidcUserInfo(kickUser));
	} catch (error) {
		const message = error instanceof Error ? error.message : 'Kick userinfo failed';
		return json({ error: message }, { status: 502 });
	}
};
