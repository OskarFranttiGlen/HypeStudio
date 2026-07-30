import { describe, expect, it } from 'vitest';
import {
	avatarInitials,
	buildProfileViewModel,
	joinedLabel,
	kickChannelUrl,
	type BuildProfileInput
} from './profile-model';

describe('avatarInitials', () => {
	it('uses first two characters for a single word', () => {
		expect(avatarInitials('xQc')).toBe('XQ');
	});

	it('uses first letters of first two words', () => {
		expect(avatarInitials('Dev Streamer')).toBe('DS');
	});

	it('falls back to username when display name is empty', () => {
		expect(avatarInitials('', 'kickuser')).toBe('KI');
	});
});

describe('kickChannelUrl', () => {
	it('builds a kick.com profile URL from slug', () => {
		expect(kickChannelUrl('xqc')).toBe('https://kick.com/xqc');
	});

	it('strips a leading @ from username', () => {
		expect(kickChannelUrl('@xqc')).toBe('https://kick.com/xqc');
	});
});

describe('joinedLabel', () => {
	it('formats account date as short month and year', () => {
		expect(joinedLabel('2024-03-15T12:00:00.000Z')).toBe('Mar 2024');
	});

	it('returns undefined for missing or invalid dates', () => {
		expect(joinedLabel(null)).toBeUndefined();
		expect(joinedLabel('not-a-date')).toBeUndefined();
	});
});

describe('buildProfileViewModel', () => {
	const base: BuildProfileInput = {
		displayName: 'xQc',
		channelSlug: 'xqc',
		joinedAt: '2024-03-15T12:00:00.000Z',
		live: true,
		pastSessions: [],
		kickConnected: true,
		supabaseConnected: true
	};

	it('maps channel identity and session flags into profile view model', () => {
		const profile = buildProfileViewModel(base);

		expect(profile.displayName).toBe('xQc');
		expect(profile.channel).toBe('xqc');
		expect(profile.bio).toBeUndefined();
		expect(profile.avatarInitials).toBe('XQ');
		expect(profile.kickUrl).toBe('https://kick.com/xqc');
		expect(profile.live).toBe(true);
		expect(profile.followersLabel).toBeUndefined();
		expect(profile.joinedLabel).toBe('Mar 2024');
		expect(profile.pastSessions).toEqual([]);
		expect(profile.kickConnected).toBe(true);
		expect(profile.supabaseConnected).toBe(true);
	});
});
