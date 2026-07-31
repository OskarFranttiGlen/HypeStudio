import { describe, expect, it, vi } from 'vitest';

const {
	assertAdminUser,
	simulateChatForUser,
	createSupabaseAdminClient,
	listAdminSimulateTargets
} = vi.hoisted(() => ({
	assertAdminUser: vi.fn(),
	simulateChatForUser: vi.fn(),
	createSupabaseAdminClient: vi.fn(() => ({})),
	listAdminSimulateTargets: vi.fn<
		() => Promise<
			{
				authUserId: string;
				username: string;
				channelId: string;
				activeSessionId: string | null;
			}[]
		>
	>(async () => [])
}));

vi.mock('$lib/server/admin-auth', () => ({ assertAdminUser }));
vi.mock('$lib/server/admin-simulate-chat', () => ({ simulateChatForUser }));
vi.mock('$lib/server/supabase-admin', () => ({ createSupabaseAdminClient }));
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

const AUTH_USER_ID = '0f7861b0-0f83-4ff0-b4d7-39dcc6d755c9';

describe('admin simulate-chat API', () => {
	it('rejects invalid JSON', async () => {
		await expect(
			POST({
				locals: createLocals(),
				request: new Request('http://localhost/api/admin/simulate-chat', {
					method: 'POST',
					body: 'not-json'
				})
			} as unknown as Parameters<typeof POST>[0])
		).rejects.toMatchObject({ status: 400 });
	});

	it('rejects missing authUserId', async () => {
		await expect(
			POST({
				locals: createLocals(),
				request: new Request('http://localhost/api/admin/simulate-chat', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ scenario: 'hyped' })
				})
			} as unknown as Parameters<typeof POST>[0])
		).rejects.toMatchObject({ status: 400 });
	});

	it('rejects an unknown scenario', async () => {
		await expect(
			POST({
				locals: createLocals(),
				request: new Request('http://localhost/api/admin/simulate-chat', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ authUserId: AUTH_USER_ID, scenario: 'bogus' })
				})
			} as unknown as Parameters<typeof POST>[0])
		).rejects.toMatchObject({ status: 400 });
	});

	it('clamps an explicit count to a positive integer <= 200', async () => {
		simulateChatForUser.mockResolvedValueOnce({
			ok: true,
			sessionId: 'sess-1',
			score: 210,
			state: 'feral',
			spike: true,
			messagesSent: 200,
			channelBootstrapped: true
		});

		await POST({
			locals: createLocals(),
			request: new Request('http://localhost/api/admin/simulate-chat', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ authUserId: AUTH_USER_ID, scenario: 'feral', count: 9999 })
			})
		} as unknown as Parameters<typeof POST>[0]);

		expect(simulateChatForUser).toHaveBeenCalledWith(
			{},
			expect.objectContaining({ authUserId: AUTH_USER_ID, scenario: 'feral', count: 200 })
		);
	});

	it('returns the chat sim result', async () => {
		listAdminSimulateTargets.mockResolvedValueOnce([
			{
				authUserId: AUTH_USER_ID,
				username: 'streamer',
				channelId: '900000001',
				activeSessionId: null
			}
		]);
		simulateChatForUser.mockResolvedValueOnce({
			ok: true,
			sessionId: 'sess-1',
			score: 78,
			state: 'hyped',
			spike: true,
			messagesSent: 20,
			channelBootstrapped: false
		});

		const response = await POST({
			locals: createLocals(),
			request: new Request('http://localhost/api/admin/simulate-chat', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ authUserId: AUTH_USER_ID, scenario: 'hyped', count: 20 })
			})
		} as unknown as Parameters<typeof POST>[0]);

		expect(response.status).toBe(200);
		const payload = await response.json();
		expect(payload).toMatchObject({ ok: true, state: 'hyped', messagesSent: 20 });
	});

	it('maps a failed result to 422', async () => {
		simulateChatForUser.mockResolvedValueOnce({
			ok: false,
			error: 'bootstrap_failed',
			step: 'channel'
		});

		const response = await POST({
			locals: createLocals(),
			request: new Request('http://localhost/api/admin/simulate-chat', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ authUserId: AUTH_USER_ID, scenario: 'calm' })
			})
		} as unknown as Parameters<typeof POST>[0]);

		expect(response.status).toBe(422);
		const payload = await response.json();
		expect(payload).toMatchObject({ ok: false, error: 'bootstrap_failed', step: 'channel' });
	});
});
