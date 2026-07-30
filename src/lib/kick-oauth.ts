/** Default Kick OAuth scopes for streamer sign-in. */
export const DEFAULT_KICK_OAUTH_SCOPES =
	'user:read channel:read chat:read events:subscribe' as const;

/** Kick OAuth endpoints (OAuth host ≠ API host). */
export const KICK_OAUTH_AUTHORIZE_URL = 'https://id.kick.com/oauth/authorize';
export const KICK_OAUTH_TOKEN_URL = 'https://id.kick.com/oauth/token';
export const KICK_OAUTH_REVOKE_URL = 'https://id.kick.com/oauth/revoke';

/** Build Supabase custom OAuth userinfo URL for this app deployment. */
export function kickOauthUserinfoUrl(appOrigin: string): string {
	const origin = appOrigin.replace(/\/$/, '');
	return `${origin}/api/auth/kick/userinfo`;
}

export function resolveKickOAuthScopes(scope: string | null | undefined): string {
	const trimmed = scope?.trim();
	return trimmed && trimmed.length > 0 ? trimmed : DEFAULT_KICK_OAUTH_SCOPES;
}

export function formatKickOAuthError(message: string, appOrigin: string): string {
	if (!message.toLowerCase().includes('missing provider id')) return message;
	return `Kick userinfo not configured in Supabase. Set UserInfo URL to ${kickOauthUserinfoUrl(appOrigin)} (must be public; use a tunnel for local dev). See docs/KICK_OAUTH.md.`;
}
