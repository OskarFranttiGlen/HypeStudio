import { afterEach, describe, expect, it, vi } from 'vitest';

const TEST_KEY_HEX = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';

function mockEncryptionKey(): void {
	vi.doMock('$env/dynamic/private', () => ({ env: { AUTH_ENCRYPTION_KEY: TEST_KEY_HEX } }));
	vi.doMock('$env/dynamic/public', () => ({ env: {} }));
}

describe('resolveKickAccessToken', () => {
	afterEach(() => {
		vi.resetModules();
	});

	it('prefers a fresh provider token over stored channel token', async () => {
		mockEncryptionKey();
		const { encryptToken } = await import('$lib/server/crypto/token-cipher');
		const { resolveKickAccessToken } = await import('./ensure-channel-webhooks');

		expect(resolveKickAccessToken(encryptToken('stored-token'), 'provider-token')).toBe(
			'provider-token'
		);
	});

	it('falls back to stored encrypted token when provider token is missing', async () => {
		mockEncryptionKey();
		const { encryptToken } = await import('$lib/server/crypto/token-cipher');
		const { resolveKickAccessToken } = await import('./ensure-channel-webhooks');

		expect(resolveKickAccessToken(encryptToken('stored-token'), null)).toBe('stored-token');
	});
});

describe('ensureChannelWebhooks', () => {
	afterEach(() => {
		vi.resetModules();
		vi.clearAllMocks();
	});

	it('returns existing subscription id without calling Kick', async () => {
		mockEncryptionKey();
		vi.doMock('$lib/server/kick/webhook-subscription', () => ({
			ensureKickWebhookSubscription: vi.fn()
		}));
		const { ensureChannelWebhooks } = await import('./ensure-channel-webhooks');
		const { ensureKickWebhookSubscription } = await import('./webhook-subscription');

		const result = await ensureChannelWebhooks(
			{} as never,
			{
				kick_channel_id: '121334446',
				kick_access_token: null,
				webhook_subscription_id: 'sub-existing'
			},
			null
		);

		expect(result).toBe('sub-existing');
		expect(ensureKickWebhookSubscription).not.toHaveBeenCalled();
	});

	it('subscribes when token is available and stores provider token', async () => {
		mockEncryptionKey();
		const update = vi.fn(async () => ({ error: null }));
		const ensureKickWebhookSubscription = vi.fn(async () => 'sub-new');
		vi.doMock('$lib/server/kick/webhook-subscription', () => ({
			ensureKickWebhookSubscription
		}));
		const { ensureChannelWebhooks } = await import('./ensure-channel-webhooks');

		const supabase = {
			from: vi.fn(() => ({
				update: vi.fn(() => ({
					eq: update
				}))
			}))
		};

		const result = await ensureChannelWebhooks(
			supabase as never,
			{
				kick_channel_id: '121334446',
				kick_access_token: null,
				webhook_subscription_id: null
			},
			'provider-token'
		);

		expect(result).toBe('sub-new');
		expect(ensureKickWebhookSubscription).toHaveBeenCalledWith(
			supabase,
			'121334446',
			'provider-token'
		);
		expect(update).toHaveBeenCalledWith('kick_channel_id', '121334446');
	});
});
