import { describe, expect, it, vi } from 'vitest';
import { withAuthTimeout } from './auth-callback';

vi.mock('$lib/server/auth-email', () => ({
	needsEmailCollection: () => false
}));

vi.mock('$lib/server/kick/provision', () => ({
	provisionStreamerFromAuth: vi.fn(async () => undefined)
}));

vi.mock('$lib/server/supabase-admin', () => ({
	createSupabaseAdminClient: vi.fn(() => ({}))
}));

import { handleAuthCallback } from './auth-callback';

describe('withAuthTimeout', () => {
	it('rejects when promise exceeds timeout', async () => {
		await expect(withAuthTimeout(new Promise(() => undefined), 20, 'test')).rejects.toThrow(
			'test_timeout'
		);
	});
});

describe('handleAuthCallback', () => {
	it('redirects to next after exchanging code without awaiting provision', async () => {
		const exchangeCodeForSession = vi.fn(async () => ({ error: null }));
		const getUser = vi.fn(async () => ({ data: { user: { id: 'user-1' } } }));
		const getSession = vi.fn(async () => ({ data: { session: { provider_token: 'kick' } } }));

		await expect(
			handleAuthCallback({
				url: new URL('https://hypestudio.vercel.app/auth/callback?code=abc&next=%2Fdashboard'),
				supabase: {
					auth: { exchangeCodeForSession, getUser, getSession }
				} as never
			})
		).rejects.toMatchObject({ status: 303, location: '/dashboard' });

		expect(exchangeCodeForSession).toHaveBeenCalledWith('abc');
	});
});
