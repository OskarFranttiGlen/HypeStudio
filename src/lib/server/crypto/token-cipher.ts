import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { env } from '$env/dynamic/private';

const TOKEN_CIPHER_VERSION = 'v1';
const AES_256_GCM = 'aes-256-gcm';
const IV_BYTE_LENGTH = 12;
const KEY_BYTE_LENGTH = 32;

function parseEncryptionKey(raw: string): Buffer {
	if (/^[0-9a-fA-F]{64}$/.test(raw)) {
		return Buffer.from(raw, 'hex');
	}

	const decoded = Buffer.from(raw, 'base64');
	if (decoded.length !== KEY_BYTE_LENGTH) {
		throw new Error('AUTH_ENCRYPTION_KEY must decode to 32 bytes');
	}

	return decoded;
}

function getEncryptionKey(): Buffer {
	const raw = env.AUTH_ENCRYPTION_KEY;
	if (!raw) throw new Error('Missing required env var: AUTH_ENCRYPTION_KEY');
	return parseEncryptionKey(raw);
}

export function encryptToken(plaintext: string): string {
	if (plaintext.length === 0) {
		throw new Error('Cannot encrypt empty token');
	}

	const key = getEncryptionKey();
	const iv = randomBytes(IV_BYTE_LENGTH);
	const cipher = createCipheriv(AES_256_GCM, key, iv);
	const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
	const tag = cipher.getAuthTag();

	return `${TOKEN_CIPHER_VERSION}:${iv.toString('base64')}:${tag.toString('base64')}:${encrypted.toString('base64')}`;
}

export function decryptToken(ciphertext: string): string {
	if (ciphertext.length === 0) {
		throw new Error('Cannot decrypt empty token');
	}

	if (!ciphertext.startsWith(`${TOKEN_CIPHER_VERSION}:`)) {
		return ciphertext;
	}

	const parts = ciphertext.split(':');
	if (parts.length !== 4) {
		throw new Error('Invalid encrypted token format');
	}

	const ivBase64 = parts[1];
	const tagBase64 = parts[2];
	const encryptedBase64 = parts[3];
	if (!ivBase64 || !tagBase64 || !encryptedBase64) {
		throw new Error('Invalid encrypted token format');
	}
	const key = getEncryptionKey();
	const iv = Buffer.from(ivBase64, 'base64');
	const tag = Buffer.from(tagBase64, 'base64');
	const encrypted = Buffer.from(encryptedBase64, 'base64');
	const decipher = createDecipheriv(AES_256_GCM, key, iv);
	decipher.setAuthTag(tag);

	const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
	return decrypted.toString('utf8');
}
