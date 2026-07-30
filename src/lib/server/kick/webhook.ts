import { createHmac, timingSafeEqual } from 'node:crypto';
import { getKickWebhookSecret } from '$lib/server/env';
import type { KickWebhookHeaders } from '$lib/server/kick/types';

export function parseKickWebhookHeaders(headers: Headers): KickWebhookHeaders | null {
	const eventType = headers.get('kick-event-type') ?? headers.get('Kick-Event-Type');
	const eventVersion = headers.get('kick-event-version') ?? headers.get('Kick-Event-Version');
	const messageId = headers.get('kick-event-message-id') ?? headers.get('Kick-Event-Message-Id');
	const timestamp = headers.get('kick-event-message-timestamp') ?? headers.get('Kick-Event-Message-Timestamp');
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

/** Verify webhook HMAC when KICK_WEBHOOK_SECRET is configured. */
export function verifyKickWebhookSignature(
	rawBody: string,
	headers: KickWebhookHeaders
): boolean {
	const secret = getKickWebhookSecret();
	if (!secret) return true;

	const payload = `${headers.messageId}.${headers.timestamp}.${rawBody}`;
	const expected = createHmac('sha256', secret).update(payload).digest('base64');

	try {
		return timingSafeEqual(Buffer.from(expected), Buffer.from(headers.signature));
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
