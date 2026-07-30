import { afterEach, describe, expect, it, vi } from 'vitest';

const TEST_KEY_HEX = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';
const OTHER_KEY_HEX = 'fedcba9876543210fedcba9876543210fedcba9876543210fedcba9876543210';

function mockEncryptionKey(key: string): void {
	vi.doMock('$env/dynamic/private', () => ({ env: { AUTH_ENCRYPTION_KEY: key } }));
}

describe('token-cipher', () => {
	afterEach(() => {
		vi.resetModules();
	});

	it('roundtrips encrypt and decrypt', async () => {
		mockEncryptionKey(TEST_KEY_HEX);
		const { encryptToken, decryptToken } = await import('./token-cipher');
		const plaintext = 'kick-oauth-access-token-abc123';

		const ciphertext = encryptToken(plaintext);

		expect(ciphertext.startsWith('v1:')).toBe(true);
		expect(decryptToken(ciphertext)).toBe(plaintext);
	});

	it('decrypts legacy plaintext when value is not versioned', async () => {
		mockEncryptionKey(TEST_KEY_HEX);
		const { decryptToken } = await import('./token-cipher');

		expect(decryptToken('legacy-plaintext-token')).toBe('legacy-plaintext-token');
	});

	it('fails decryption with the wrong key', async () => {
		mockEncryptionKey(TEST_KEY_HEX);
		const { encryptToken } = await import('./token-cipher');
		const ciphertext = encryptToken('secret-token');

		vi.resetModules();
		mockEncryptionKey(OTHER_KEY_HEX);
		const { decryptToken } = await import('./token-cipher');

		expect(() => decryptToken(ciphertext)).toThrow();
	});

	it('rejects empty plaintext on encrypt', async () => {
		mockEncryptionKey(TEST_KEY_HEX);
		const { encryptToken } = await import('./token-cipher');

		expect(() => encryptToken('')).toThrow('Cannot encrypt empty token');
	});

	it('rejects empty ciphertext on decrypt', async () => {
		mockEncryptionKey(TEST_KEY_HEX);
		const { decryptToken } = await import('./token-cipher');

		expect(() => decryptToken('')).toThrow('Cannot decrypt empty token');
	});

	it('rejects invalid versioned format', async () => {
		mockEncryptionKey(TEST_KEY_HEX);
		const { decryptToken } = await import('./token-cipher');

		expect(() => decryptToken('v1:only-two-parts')).toThrow('Invalid encrypted token format');
	});

	it('accepts a base64-encoded 32-byte key', async () => {
		const base64Key = Buffer.from(TEST_KEY_HEX, 'hex').toString('base64');
		mockEncryptionKey(base64Key);
		const { encryptToken, decryptToken } = await import('./token-cipher');
		const plaintext = 'base64-key-token';

		expect(decryptToken(encryptToken(plaintext))).toBe(plaintext);
	});
});
