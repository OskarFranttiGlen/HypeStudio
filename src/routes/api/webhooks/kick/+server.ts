import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import {
	ingestChatMessage,
	parseChatMessageEvent,
	resolveChannelIdFromEvent
} from '$lib/server/chat-ingest';
import {
	parseKickWebhookHeaders,
	parseKickWebhookJson,
	verifyKickWebhookSignature
} from '$lib/server/kick/webhook';
import { createSupabaseAdminClient } from '$lib/server/supabase-admin';
import { triggerSentimentOnSpike } from '$lib/server/sentiment/pipeline';
import type { HypeState } from '$lib/database.types';

export const POST: RequestHandler = async ({ request, getClientAddress }) => {
	const rawBody = await request.text();
	const headers = parseKickWebhookHeaders(request.headers);

	if (!headers) {
		return json({ ok: false, error: 'Missing Kick webhook headers' }, { status: 400 });
	}

	if (!verifyKickWebhookSignature(rawBody, headers)) {
		const admin = createSupabaseAdminClient();
		await admin.from('security_events').insert({
			kind: 'kick_webhook_invalid_signature',
			detail: { messageId: headers.messageId, eventType: headers.eventType },
			ip: getClientAddress()
		});
		return json({ ok: false, error: 'Invalid signature' }, { status: 401 });
	}

	let body: Record<string, unknown>;
	try {
		body = parseKickWebhookJson(rawBody);
	} catch {
		return json({ ok: false, error: 'Invalid JSON' }, { status: 400 });
	}

	if (headers.eventType !== 'chat.message.sent') {
		return json({ ok: true, ignored: headers.eventType });
	}

	const event = parseChatMessageEvent(body);
	const channelId = resolveChannelIdFromEvent(event);
	if (!channelId) {
		return json({ ok: false, error: 'Missing broadcaster channel id' }, { status: 422 });
	}

	const admin = createSupabaseAdminClient();
	const result = await ingestChatMessage(admin, channelId, event, body);

	if (!result) {
		return json({ ok: true, ignored: 'no_active_session' });
	}

	void triggerSentimentOnSpike(admin, {
		sessionId: result.sessionId,
		score: result.score,
		state: result.state as HypeState,
		spike: result.spike
	}).catch((error: unknown) => {
		console.error('sentiment pipeline failed', error);
	});

	return json({ ok: true, ...result });
};
