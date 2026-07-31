import { describe, expect, it } from 'vitest';
import { oauthRedirectTarget } from './oauth-redirect';

describe('oauthRedirectTarget', () => {
	it('returns the url on a successful action with ok and url', () => {
		expect(
			oauthRedirectTarget({
				type: 'success',
				data: { ok: true, error: null, url: 'https://kick.com/oauth/redirect' }
			})
		).toBe('https://kick.com/oauth/redirect');
	});

	it('returns null when the action reports failure', () => {
		expect(
			oauthRedirectTarget({
				type: 'success',
				data: { ok: false, error: 'denied', url: null }
			})
		).toBeNull();
	});

	it('returns null when the url is missing', () => {
		expect(
			oauthRedirectTarget({ type: 'success', data: { ok: true, error: null, url: null } })
		).toBeNull();
	});

	it('returns null when data is missing', () => {
		expect(oauthRedirectTarget({ type: 'success', data: null })).toBeNull();
	});

	it('returns null for non-success action types', () => {
		expect(
			oauthRedirectTarget({
				type: 'failure',
				data: { ok: true, error: null, url: 'https://stale' }
			})
		).toBeNull();
	});
});
