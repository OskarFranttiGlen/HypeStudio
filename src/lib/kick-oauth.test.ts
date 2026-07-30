import { describe, expect, it } from 'vitest';
import {
	DEFAULT_KICK_OAUTH_SCOPES,
	formatKickOAuthError,
	kickOauthUserinfoUrl,
	resolveKickOAuthScopes
} from './kick-oauth';

describe('resolveKickOAuthScopes', () => {
	it('returns defaults when scope is missing', () => {
		expect(resolveKickOAuthScopes(null)).toBe(DEFAULT_KICK_OAUTH_SCOPES);
		expect(resolveKickOAuthScopes('   ')).toBe(DEFAULT_KICK_OAUTH_SCOPES);
	});

	it('passes through custom scopes', () => {
		expect(resolveKickOAuthScopes('user:read')).toBe('user:read');
	});
});

describe('kickOauthUserinfoUrl', () => {
	it('builds userinfo shim URL', () => {
		expect(kickOauthUserinfoUrl('http://localhost:5173')).toBe(
			'http://localhost:5173/api/auth/kick/userinfo'
		);
	});
});

describe('formatKickOAuthError', () => {
	it('adds setup hint for missing provider id', () => {
		const message = formatKickOAuthError('error missing provider id', 'http://localhost:5173');
		expect(message).toContain('/api/auth/kick/userinfo');
		expect(message).toContain('Supabase');
	});
});
