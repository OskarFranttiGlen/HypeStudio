import type { KickUser } from '$lib/server/kick/types';

/** OIDC-shaped userinfo for Supabase custom OAuth (requires `sub`). */
export interface KickOidcUserInfo {
	sub: string;
	name: string;
	preferred_username: string;
	picture?: string;
	user_id: number;
}

/** Kick email is often unverified — omit so Supabase does not block OAuth. */
export function kickUserToOidcUserInfo(user: KickUser): KickOidcUserInfo {
	const name = user.name.trim();
	return {
		sub: String(user.user_id),
		user_id: user.user_id,
		name,
		preferred_username: name,
		...(user.profile_picture ? { picture: user.profile_picture } : {})
	};
}

export function readBearerToken(authorizationHeader: string | null): string | null {
	if (!authorizationHeader?.startsWith('Bearer ')) return null;
	const token = authorizationHeader.slice('Bearer '.length).trim();
	return token.length > 0 ? token : null;
}
