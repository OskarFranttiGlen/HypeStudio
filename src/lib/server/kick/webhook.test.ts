import { createSign, generateKeyPairSync } from 'node:crypto';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { KickWebhookHeaders } from './types';

function mockEnv(): void {
	vi.doMock('$env/dynamic/private', () => ({ env: {} }));
	vi.doMock('$env/dynamic/public', () => ({ env: {} }));
}

function makeHeaders(
	overrides: Partial<KickWebhookHeaders>,
	messageId = '01J00000000000000000000000',
	timestamp = '2026-07-31T00:00:00Z'
): KickWebhookHeaders {
	return {
		eventType: 'chat.message.sent',
		eventVersion: '1',
		messageId,
		timestamp,
		signature: '',
		...overrides
	};
}

function signPayload(privateKeyPem: string, payload: string): string {
	const signer = createSign('RSA-SHA256');
	signer.update(payload);
	signer.end();
	return signer.sign(privateKeyPem, 'base64');
}

function mockPublicKeyFetch(publicKeyPem: string): void {
	vi.stubGlobal(
		'fetch',
		vi.fn(async () => new Response(JSON.stringify({ public_key: publicKeyPem }), { status: 200 }))
	);
}

describe('verifyKickWebhookSignature (Kick RSA public key)', () => {
	let privateKeyPem: string;
	let publicKeyPem: string;

	beforeAll(() => {
		const pair = generateKeyPairSync('rsa', {
			modulusLength: 2048,
			publicKeyEncoding: { type: 'spki', format: 'pem' },
			privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
		});
		privateKeyPem = pair.privateKey;
		publicKeyPem = pair.publicKey;
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		vi.resetModules();
	});

	it('accepts a payload signed with the Kick private key', async () => {
		mockEnv();
		mockPublicKeyFetch(publicKeyPem);
		const { verifyKickWebhookSignature } = await import('./webhook');

		const rawBody = JSON.stringify({ content: 'hype!' });
		const headers = makeHeaders({
			signature: signPayload(
				privateKeyPem,
				`${'01J00000000000000000000000'}.${'2026-07-31T00:00:00Z'}.${rawBody}`
			)
		});

		await expect(verifyKickWebhookSignature(rawBody, headers)).resolves.toBe(true);
	});

	it('rejects when the body was tampered after signing', async () => {
		mockEnv();
		mockPublicKeyFetch(publicKeyPem);
		const { verifyKickWebhookSignature } = await import('./webhook');

		const signedBody = JSON.stringify({ content: 'hype!' });
		const tamperedBody = JSON.stringify({ content: 'fake hype' });
		const headers = makeHeaders({
			signature: signPayload(
				privateKeyPem,
				`${'01J00000000000000000000000'}.${'2026-07-31T00:00:00Z'}.${signedBody}`
			)
		});

		await expect(verifyKickWebhookSignature(tamperedBody, headers)).resolves.toBe(false);
	});

	it('rejects a signature from a different key', async () => {
		mockEnv();
		mockPublicKeyFetch(publicKeyPem);
		const { verifyKickWebhookSignature } = await import('./webhook');

		const attacker = generateKeyPairSync('rsa', {
			modulusLength: 2048,
			publicKeyEncoding: { type: 'spki', format: 'pem' },
			privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
		});
		const rawBody = JSON.stringify({ content: 'hype!' });
		const headers = makeHeaders({
			signature: signPayload(
				attacker.privateKey,
				`${'01J00000000000000000000000'}.${'2026-07-31T00:00:00Z'}.${rawBody}`
			)
		});

		await expect(verifyKickWebhookSignature(rawBody, headers)).resolves.toBe(false);
	});

	it('fails closed when the public key cannot be fetched', async () => {
		mockEnv();
		vi.stubGlobal(
			'fetch',
			vi.fn(async () => new Response('boom', { status: 500 }))
		);
		const { verifyKickWebhookSignature } = await import('./webhook');

		const rawBody = JSON.stringify({ content: 'hype!' });
		const headers = makeHeaders({
			signature: signPayload(
				privateKeyPem,
				`${'01J00000000000000000000000'}.${'2026-07-31T00:00:00Z'}.${rawBody}`
			)
		});

		await expect(verifyKickWebhookSignature(rawBody, headers)).resolves.toBe(false);
	});

	it('caches the public key across verifications', async () => {
		mockEnv();
		mockPublicKeyFetch(publicKeyPem);
		const { verifyKickWebhookSignature } = await import('./webhook');

		const rawBody = JSON.stringify({ content: 'hype!' });
		const headers = makeHeaders({
			signature: signPayload(
				privateKeyPem,
				`${'01J00000000000000000000000'}.${'2026-07-31T00:00:00Z'}.${rawBody}`
			)
		});

		await verifyKickWebhookSignature(rawBody, headers);
		await verifyKickWebhookSignature(rawBody, headers);

		expect(
			vi.mocked(fetch).mock.calls.filter(([url]) => String(url).includes('public-key'))
		).toHaveLength(1);
	});
});
