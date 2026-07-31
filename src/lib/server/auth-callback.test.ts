import { describe, expect, it, vi } from 'vitest';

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

describe('handleAuthCallback', () => {
	it('redirects to next after exchanging code', async () => {
		const exchangeCodeForSession = vi.fn(async () => ({ error: null }));
		const getUser = vi
			.fn()
			.mockResolvedValueOnce({ data: { user: { id: 'user-1' } } })
			.mockResolvedValueOnce({ data: { user: { id: 'user-1' } } });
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
