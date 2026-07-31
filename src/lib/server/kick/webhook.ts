import { verify as cryptoVerify } from 'node:crypto';
import { getKickApiBaseUrl } from '$lib/server/env';
import type { KickWebhookHeaders } from '$lib/server/kick/types';

export function parseKickWebhookHeaders(headers: Headers): KickWebhookHeaders | null {
	const eventType = headers.get('kick-event-type') ?? headers.get('Kick-Event-Type');
	const eventVersion = headers.get('kick-event-version') ?? headers.get('Kick-Event-Version');
	const messageId = headers.get('kick-event-message-id') ?? headers.get('Kick-Event-Message-Id');
	const timestamp =
		headers.get('kick-event-message-timestamp') ?? headers.get('Kick-Event-Message-Timestamp');
	const signature = headers.get('kick-event-signature') ?? headers.get('Kick-Event-Signature');

	if (!eventType || !eventVersion || !messageId || !timestamp || !signature) return null;

	const subscriptionId =
		headers.get('kick-event-subscription-id') ?? headers.get('Kick-Event-Subscription-Id');

	return {
		eventType,
		eventVersion,
		messageId,
		timestamp,
		signature,
		...(subscriptionId ? { subscriptionId } : {})
	};
}

let cachedPublicKey: string | null = null;

/** Kick signs webhooks with its RSA private key; the public key is unauthenticated and cacheable. */
async function fetchKickPublicKey(): Promise<string> {
	if (cachedPublicKey) return cachedPublicKey;

	const base = getKickApiBaseUrl().replace(/\/$/, '');
	const response = await fetch(`${base}/public/v1/public-key`, {
		headers: { Accept: 'application/json' }
	});
	if (!response.ok) throw new Error(`Kick public key fetch failed (${response.status})`);

	const payload = (await response.json()) as { public_key?: string };
	if (!payload.public_key) throw new Error('Kick public key payload missing');

	cachedPublicKey = payload.public_key;
	return cachedPublicKey;
}

/** Verify Kick-Event-Signature with Kick's RSA public key. Fails closed. */
export async function verifyKickWebhookSignature(
	rawBody: string,
	headers: KickWebhookHeaders
): Promise<boolean> {
	try {
		const publicKey = await fetchKickPublicKey();
		const payload = `${headers.messageId}.${headers.timestamp}.${rawBody}`;
		const signature = Buffer.from(headers.signature, 'base64');
		return cryptoVerify('RSA-SHA256', Buffer.from(payload), publicKey, signature);
	} catch {
		return false;
	}
}

export function parseKickWebhookJson(rawBody: string): Record<string, unknown> {
	const parsed: unknown = JSON.parse(rawBody);
	if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
		throw new Error('Invalid webhook JSON body');
	}
	return parsed as Record<string, unknown>;
}
