import { describe, expect, it, vi, beforeEach } from 'vitest';

const { runHypeTick, triggerSentimentOnSpike, createSupabaseAdminClient, env } = vi.hoisted(() => ({
	runHypeTick: vi.fn(async () => []),
	triggerSentimentOnSpike: vi.fn(async () => undefined),
	createSupabaseAdminClient: vi.fn(() => ({})),
	env: { CRON_SECRET: 'test-cron-secret' as string | undefined }
}));

vi.mock('$env/dynamic/private', () => ({ env }));
vi.mock('$lib/server/hype-recompute', () => ({ runHypeTick }));
vi.mock('$lib/server/sentiment/pipeline', () => ({ triggerSentimentOnSpike }));
vi.mock('$lib/server/supabase-admin', () => ({ createSupabaseAdminClient }));

import { GET } from './+server';

describe('hype-tick cron auth', () => {
	beforeEach(() => {
		env.CRON_SECRET = 'test-cron-secret';
		runHypeTick.mockClear();
	});

	it('rejects requests without cron secret', async () => {
		const response = await GET({
			request: new Request('http://localhost/api/cron/hype-tick')
		} as Parameters<typeof GET>[0]);

		expect(response.status).toBe(401);
		expect(runHypeTick).not.toHaveBeenCalled();
	});

	it('accepts x-cron-secret header', async () => {
		const response = await GET({
			request: new Request('http://localhost/api/cron/hype-tick', {
				headers: { 'x-cron-secret': 'test-cron-secret' }
			})
		} as Parameters<typeof GET>[0]);

		expect(response.status).toBe(200);
		expect(runHypeTick).toHaveBeenCalledOnce();
	});

	it('accepts Authorization Bearer for Vercel cron', async () => {
		const response = await GET({
			request: new Request('http://localhost/api/cron/hype-tick', {
				headers: { authorization: 'Bearer test-cron-secret' }
			})
		} as Parameters<typeof GET>[0]);

		expect(response.status).toBe(200);
		expect(runHypeTick).toHaveBeenCalledOnce();
	});
});
