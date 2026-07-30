import type { User } from '@supabase/supabase-js';

export interface KickIdentity {
	kickUserId: string;
	username: string | null;
	displayName: string | null;
	avatarUrl: string | null;
}

function readString(value: unknown): string | null {
	return typeof value === 'string' && value.length > 0 ? value : null;
}

function readNumberAsString(value: unknown): string | null {
	if (typeof value === 'number' && Number.isFinite(value)) return String(value);
	if (typeof value === 'string' && value.length > 0) return value;
	return null;
}

/** Resolve Kick identity from Supabase Auth user (custom:kick provider). */
export function getKickIdentity(user: User): KickIdentity | null {
	const meta = user.user_metadata ?? {};
	const appMeta = user.app_metadata ?? {};

	const kickIdentity = user.identities?.find(
		(identity) => identity.provider === 'kick' || identity.provider === 'custom:kick'
	);
	const identityData = kickIdentity?.identity_data ?? {};

	const kickUserId =
		readNumberAsString(meta.user_id) ??
		readNumberAsString(meta.provider_id) ??
		readNumberAsString(meta.sub) ??
		readNumberAsString(identityData.user_id) ??
		readNumberAsString(identityData.sub) ??
		readString(kickIdentity?.id);

	if (!kickUserId) return null;

	const username =
		readString(meta.username) ??
		readString(meta.preferred_username) ??
		readString(meta.slug) ??
		readString(identityData.username) ??
		readString(identityData.slug);

	const displayName =
		readString(meta.name) ??
		readString(meta.full_name) ??
		readString(identityData.name) ??
		username;

	const avatarUrl =
		readString(meta.avatar_url) ??
		readString(meta.profile_picture) ??
		readString(identityData.profile_picture) ??
		readString(appMeta.avatar_url);

	return { kickUserId, username, displayName, avatarUrl };
}

export function getProviderAccessToken(
	session: { provider_token?: string | null } | null
): string | null {
	return session?.provider_token ?? null;
}
