import { describe, expect, it, vi } from 'vitest';

const { assertAdminUser, simulateChatForUser, triggerSentimentOnSpike, createSupabaseAdminClient } =
	vi.hoisted(() => ({
		assertAdminUser: vi.fn(),
		simulateChatForUser: vi.fn(),
		triggerSentimentOnSpike: vi.fn(async () => undefined),
		createSupabaseAdminClient: vi.fn(() => ({}))
	}));

vi.mock('$lib/server/admin-auth', () => ({ assertAdminUser }));
vi.mock('$lib/server/admin-simulate-chat', () => ({ simulateChatForUser }));
vi.mock('$lib/server/sentiment/pipeline', () => ({ triggerSentimentOnSpike }));
vi.mock('$lib/server/supabase-admin', () => ({ createSupabaseAdminClient }));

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

describe('admin simulate-chat API', () => {
	it('rejects missing authUserId', async () => {
		await expect(
			POST({
				locals: createLocals(),
				request: new Request('http://localhost/api/admin/simulate-chat', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ content: 'Pog' })
				})
			} as unknown as Parameters<typeof POST>[0])
		).rejects.toMatchObject({ status: 400 });
	});

	it('returns hype result from simulateChatForUser', async () => {
		simulateChatForUser.mockResolvedValue({
			ok: true,
			sessionId: 'sess-1',
			score: 72,
			state: 'hyped',
			spike: true,
			sessionStarted: false
		});

		const response = await POST({
			locals: createLocals(),
			request: new Request('http://localhost/api/admin/simulate-chat', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					authUserId: '11111111-1111-4111-8111-111111111111',
					content: 'PogChamp'
				})
			})
		} as unknown as Parameters<typeof POST>[0]);

		expect(response.status).toBe(200);
		const payload = await response.json();
		expect(payload).toMatchObject({ ok: true, score: 72, state: 'hyped' });
		expect(triggerSentimentOnSpike).toHaveBeenCalledOnce();
	});
});
