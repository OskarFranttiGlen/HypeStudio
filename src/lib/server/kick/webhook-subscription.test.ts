import { afterEach, describe, expect, it, vi } from 'vitest';

describe('ensureKickWebhookSubscription', () => {
	afterEach(() => {
		vi.resetModules();
		vi.clearAllMocks();
	});

	it('reuses an existing chat subscription from Kick', async () => {
		const eq = vi.fn(async () => ({ error: null }));
		const supabase = {
			from: vi.fn(() => ({
				update: vi.fn(() => ({ eq }))
			}))
		};

		vi.doMock('$lib/server/kick/client', () => ({
			listKickEventSubscriptions: vi.fn(async () => [
				{ name: 'chat.message.sent', subscription_id: 'sub-chat' }
			]),
			subscribeKickWebhookEvents: vi.fn()
		}));

		const { ensureKickWebhookSubscription } = await import('./webhook-subscription');
		const { subscribeKickWebhookEvents } = await import('./client');

		const result = await ensureKickWebhookSubscription(supabase as never, '121334446', 'token');

		expect(result).toBe('sub-chat');
		expect(subscribeKickWebhookEvents).not.toHaveBeenCalled();
		expect(eq).toHaveBeenCalledWith('kick_channel_id', '121334446');
	});

	it('creates a subscription when none exists', async () => {
		const eq = vi.fn(async () => ({ error: null }));
		const supabase = {
			from: vi.fn(() => ({
				update: vi.fn(() => ({ eq }))
			}))
		};

		vi.doMock('$lib/server/kick/client', () => ({
			listKickEventSubscriptions: vi.fn(async () => []),
			subscribeKickWebhookEvents: vi.fn(async () => [
				{ event: 'chat.message.sent', id: 'sub-created' }
			])
		}));

		const { ensureKickWebhookSubscription } = await import('./webhook-subscription');
		const { subscribeKickWebhookEvents } = await import('./client');

		const result = await ensureKickWebhookSubscription(supabase as never, '121334446', 'token');

		expect(result).toBe('sub-created');
		expect(subscribeKickWebhookEvents).toHaveBeenCalledWith('token', 121334446);
	});
});
