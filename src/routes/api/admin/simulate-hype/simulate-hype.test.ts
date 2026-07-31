import { describe, expect, it, vi } from 'vitest';

const {
	assertAdminUser,
	simulateHypeForUser,
	createSupabaseAdminClient,
	mergeAdminTargets,
	listAdminSimulateTargets
} = vi.hoisted(() => ({
	assertAdminUser: vi.fn(),
	simulateHypeForUser: vi.fn(),
	createSupabaseAdminClient: vi.fn(() => ({})),
	mergeAdminTargets: vi.fn((rows: unknown[]) => rows),
	listAdminSimulateTargets: vi.fn(async () => [])
}));

vi.mock('$lib/server/admin-auth', () => ({ assertAdminUser }));
vi.mock('$lib/server/admin-simulate-hype', () => ({ simulateHypeForUser }));
vi.mock('$lib/server/supabase-admin', () => ({ createSupabaseAdminClient }));
vi.mock('$lib/server/admin-hackathon-targets', () => ({ mergeAdminTargets }));
vi.mock('$lib/server/admin-targets', () => ({ listAdminSimulateTargets }));

import { POST } from './+server';

function createLocals() {
	return {
		supabase: {
			auth: {
				getUser: vi.fn(async () => ({ data: { user: { id: 'admin-user' } } }))
			}
		}
	};
}

describe('admin simulate-hype API', () => {
	it('rejects invalid state', async () => {
		await expect(
			POST({
				locals: createLocals(),
				request: new Request('http://localhost/api/admin/simulate-hype', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({
						authUserId: '0f7861b0-0f83-4ff0-b4d7-39dcc6d755c9',
						state: 'bogus'
					})
				})
			} as unknown as Parameters<typeof POST>[0])
		).rejects.toMatchObject({ status: 400 });
	});

	it('returns hype result from simulateHypeForUser', async () => {
		simulateHypeForUser.mockResolvedValue({
			ok: true,
			sessionId: 'sess-1',
			score: 72,
			state: 'hyped',
			channelBootstrapped: true
		});

		const response = await POST({
			locals: createLocals(),
			request: new Request('http://localhost/api/admin/simulate-hype', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					authUserId: '0f7861b0-0f83-4ff0-b4d7-39dcc6d755c9',
					state: 'hyped'
				})
			})
		} as unknown as Parameters<typeof POST>[0]);

		expect(response.status).toBe(200);
		const payload = await response.json();
		expect(payload).toMatchObject({ ok: true, state: 'hyped' });
	});
});
