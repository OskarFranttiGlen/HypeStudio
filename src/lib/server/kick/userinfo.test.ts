import { describe, expect, it } from 'vitest';
import { kickUserToOidcUserInfo, readBearerToken } from './userinfo';

describe('kickUserToOidcUserInfo', () => {
	it('maps Kick user to OIDC userinfo with sub', () => {
		expect(
			kickUserToOidcUserInfo({
				user_id: 42,
				name: 'OskarFranttiGlen',
				email: 'oskar@example.com',
				profile_picture: 'https://kick.com/avatar.webp'
			})
		).toEqual({
			sub: '42',
			user_id: 42,
			name: 'OskarFranttiGlen',
			preferred_username: 'OskarFranttiGlen',
			picture: 'https://kick.com/avatar.webp'
		});
	});

	it('does not forward Kick email even when present', () => {
		const info = kickUserToOidcUserInfo({
			user_id: 1,
			name: 'streamer',
			email: 'unverified@kick.com'
		});
		expect(info).not.toHaveProperty('email');
	});
});

describe('readBearerToken', () => {
	it('returns null when header missing', () => {
		expect(readBearerToken(null)).toBeNull();
	});

	it('extracts bearer token', () => {
		expect(readBearerToken('Bearer kick-token')).toBe('kick-token');
	});
});
