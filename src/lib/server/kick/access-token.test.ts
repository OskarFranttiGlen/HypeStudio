import { afterEach, describe, expect, it, vi } from 'vitest';

const TEST_KEY_HEX = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';

function mockEncryptionKey(key: string): void {
	vi.doMock('$env/dynamic/private', () => ({ env: { AUTH_ENCRYPTION_KEY: key } }));
}

describe('getChannelAccessToken', () => {
	afterEach(() => {
		vi.resetModules();
	});

	it('returns null when channel has no stored token', async () => {
		mockEncryptionKey(TEST_KEY_HEX);
		const { getChannelAccessToken } = await import('./access-token');

		expect(getChannelAccessToken({ kick_access_token: null })).toBeNull();
	});

	it('decrypts stored encrypted token', async () => {
		mockEncryptionKey(TEST_KEY_HEX);
		const { encryptToken } = await import('$lib/server/crypto/token-cipher');
		const { getChannelAccessToken } = await import('./access-token');
		const plaintext = 'kick-access-token-xyz';

		expect(getChannelAccessToken({ kick_access_token: encryptToken(plaintext) })).toBe(plaintext);
	});

	it('returns legacy plaintext token unchanged', async () => {
		mockEncryptionKey(TEST_KEY_HEX);
		const { getChannelAccessToken } = await import('./access-token');

		expect(getChannelAccessToken({ kick_access_token: 'legacy-plaintext' })).toBe(
			'legacy-plaintext'
		);
	});

	it('returns null when decryption fails', async () => {
		mockEncryptionKey(TEST_KEY_HEX);
		const { encryptToken } = await import('$lib/server/crypto/token-cipher');
		const ciphertext = encryptToken('secret');

		vi.resetModules();
		mockEncryptionKey('fedcba9876543210fedcba9876543210fedcba9876543210fedcba9876543210');
		const { getChannelAccessToken } = await import('./access-token');

		expect(getChannelAccessToken({ kick_access_token: ciphertext })).toBeNull();
	});
});
