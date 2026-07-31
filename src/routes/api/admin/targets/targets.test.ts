import { describe, expect, it, vi } from 'vitest';

const { assertAdminUser, listAdminSimulateTargets, createSupabaseAdminClient } = vi.hoisted(() => ({
	assertAdminUser: vi.fn(),
	listAdminSimulateTargets: vi.fn(async () => [
		{
			authUserId: '0f7861b0-0f83-4ff0-b4d7-39dcc6d755c9',
			username: 'OskarFranttiGlen',
			channelId: '42',
			activeSessionId: null
		}
	]),
	createSupabaseAdminClient: vi.fn(() => ({}))
}));

vi.mock('$lib/server/admin-auth', () => ({ assertAdminUser }));
vi.mock('$lib/server/admin-targets', () => ({ listAdminSimulateTargets }));
vi.mock('$lib/server/supabase-admin', () => ({ createSupabaseAdminClient }));

import { GET } from './+server';

function createLocals() {
	return {
		supabase: {
			auth: {
				getUser: vi.fn(async () => ({ data: { user: { id: 'admin-user' } } }))
			}
		}
	};
}

describe('admin targets API', () => {
	it('returns streamers from service-role loader', async () => {
		const response = await GET({
			locals: createLocals(),
			url: new URL('http://localhost/api/admin/targets')
		} as unknown as Parameters<typeof GET>[0]);

		expect(response.status).toBe(200);
		const payload = await response.json();
		expect(payload.targets[0]).toMatchObject({ username: 'OskarFranttiGlen' });
	});

	it('filters streamers by query param', async () => {
		const response = await GET({
			locals: createLocals(),
			url: new URL('http://localhost/api/admin/targets?q=oskar')
		} as unknown as Parameters<typeof GET>[0]);

		const payload = await response.json();
		expect(payload.targets).toHaveLength(1);
	});
});
