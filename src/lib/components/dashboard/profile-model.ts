import type { PastSession } from './mock-data';

export interface ProfileViewModel {
	displayName: string;
	channel: string;
	bio?: string;
	avatarInitials: string;
	kickUrl: string;
	live: boolean;
	followersLabel?: string;
	joinedLabel?: string;
	pastSessions: PastSession[];
	kickConnected: boolean;
	supabaseConnected: boolean;
}

export interface BuildProfileInput {
	displayName: string;
	channelSlug: string;
	bio?: string;
	joinedAt: string | null;
	live: boolean;
	pastSessions: PastSession[];
	kickConnected: boolean;
	supabaseConnected: boolean;
	followersLabel?: string;
}

export function avatarInitials(displayName: string, username?: string): string {
	const source = displayName.trim() || username?.trim() || '?';
	const parts = source.split(/\s+/).filter(Boolean);
	if (parts.length >= 2) {
		const first = parts[0]?.[0] ?? '';
		const second = parts[1]?.[0] ?? '';
		return `${first}${second}`.toUpperCase();
	}
	const word = parts[0] ?? source;
	return word.slice(0, 2).toUpperCase();
}

export function kickChannelUrl(username: string): string {
	const slug = username.trim().replace(/^@/, '');
	return `https://kick.com/${encodeURIComponent(slug)}`;
}

export function joinedLabel(iso: string | null | undefined): string | undefined {
	if (!iso) return undefined;
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return undefined;
	return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export function buildProfileViewModel(input: BuildProfileInput): ProfileViewModel {
	const joined = joinedLabel(input.joinedAt);
	return {
		displayName: input.displayName,
		channel: input.channelSlug,
		...(input.bio !== undefined ? { bio: input.bio } : {}),
		avatarInitials: avatarInitials(input.displayName, input.channelSlug),
		kickUrl: kickChannelUrl(input.channelSlug),
		live: input.live,
		...(input.followersLabel !== undefined ? { followersLabel: input.followersLabel } : {}),
		...(joined !== undefined ? { joinedLabel: joined } : {}),
		pastSessions: input.pastSessions,
		kickConnected: input.kickConnected,
		supabaseConnected: input.supabaseConnected
	};
}
