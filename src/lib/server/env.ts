import { env as envPublic } from '$env/dynamic/public';
import { env as envPrivate } from '$env/dynamic/private';

function required(value: string | undefined, name: string): string {
	if (!value) throw new Error(`Missing required env var: ${name}`);
	return value;
}

function optional(value: string | undefined, fallback: string): string {
	return value && value.length > 0 ? value : fallback;
}

export function getPublicAppUrl(): string {
	return optional(envPublic.PUBLIC_APP_URL, 'http://localhost:5173');
}

export function getSupabasePublicConfig(): { url: string; anonKey: string } {
	return {
		url: required(envPublic.PUBLIC_SUPABASE_URL, 'PUBLIC_SUPABASE_URL'),
		anonKey: required(envPublic.PUBLIC_SUPABASE_ANON_KEY, 'PUBLIC_SUPABASE_ANON_KEY')
	};
}

export function getSupabaseServiceRoleKey(): string {
	return required(envPrivate.SUPABASE_SERVICE_ROLE_KEY, 'SUPABASE_SERVICE_ROLE_KEY');
}

export function getKickWebhookSecret(): string | null {
	const secret = envPrivate.KICK_WEBHOOK_SECRET;
	return secret && secret.length > 0 ? secret : null;
}

export function getKickApiBaseUrl(): string {
	return optional(envPrivate.KICK_API_BASE_URL, 'https://api.kick.com');
}

export function getKickOAuthConfig(): {
	clientId: string;
	clientSecret: string;
	redirectUri: string;
} {
	return {
		clientId: required(envPrivate.KICK_CLIENT_ID, 'KICK_CLIENT_ID'),
		clientSecret: required(envPrivate.KICK_CLIENT_SECRET, 'KICK_CLIENT_SECRET'),
		redirectUri: optional(envPrivate.KICK_REDIRECT_URI, `${getPublicAppUrl()}/auth/callback`)
	};
}
