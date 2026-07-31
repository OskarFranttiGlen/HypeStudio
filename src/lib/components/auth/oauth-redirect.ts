import type { OAuthResult } from './oauth-result';

export interface OAuthActionResult {
	type: string;
	data?: unknown;
}

function isOAuthResult(value: unknown): value is OAuthResult {
	if (typeof value !== 'object' || value === null) return false;
	const v = value as Record<string, unknown>;
	return (
		typeof v.ok === 'boolean' &&
		(v.error === null || typeof v.error === 'string') &&
		(v.url === null || typeof v.url === 'string')
	);
}

/** Returns the OAuth URL to redirect to after a form action, or null if no redirect. */
export function oauthRedirectTarget(result: OAuthActionResult): string | null {
	if (result.type !== 'success') return null;
	if (!isOAuthResult(result.data)) return null;
	const data = result.data;
	if (!data.ok || !data.url) return null;
	return data.url;
}
