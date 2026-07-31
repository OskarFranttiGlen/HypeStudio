import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import {
	ingestChatMessage,
	parseChatMessageEvent,
	resolveChannelIdFromEvent
} from '$lib/server/chat-ingest';
import {
	parseLivestreamStatusEvent,
	resolveChannelIdFromLivestreamEvent
} from '$lib/server/kick/livestream-events';
import { endActiveSession, startSessionForChannel } from '$lib/server/kick/provision';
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

	if (!(await verifyKickWebhookSignature(rawBody, headers))) {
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

	const admin = createSupabaseAdminClient();

	if (headers.eventType === 'livestream.status.updated') {
		const event = parseLivestreamStatusEvent(body);
		const channelId = resolveChannelIdFromLivestreamEvent(event);
		if (!channelId) {
			return json({ ok: false, error: 'Missing broadcaster channel id' }, { status: 422 });
		}

		if (event.is_live === true) {
			const sessionId = await startSessionForChannel(admin, channelId, event.started_at);
			return json({ ok: true, action: 'session_started', sessionId });
		}

		if (event.is_live === false) {
			const sessionId = await endActiveSession(admin, channelId);
			return json({
				ok: true,
				action: sessionId ? 'session_ended' : 'no_active_session',
				...(sessionId ? { sessionId } : {})
			});
		}

		console.info('kick webhook livestream.status.updated ignored', {
			channelId,
			is_live: event.is_live
		});
		return json({ ok: true, ignored: 'livestream_status_unknown' });
	}

	if (headers.eventType !== 'chat.message.sent') {
		return json({ ok: true, ignored: headers.eventType });
	}

	const event = parseChatMessageEvent(body);
	const channelId = resolveChannelIdFromEvent(event);
	if (!channelId) {
		return json({ ok: false, error: 'Missing broadcaster channel id' }, { status: 422 });
	}

	const result = await ingestChatMessage(admin, channelId, event, body);

	if (!result) {
		return json({ ok: true, ignored: 'no_active_session' });
	}

	if (result.duplicate) {
		return json({ ok: true, duplicate: true, sessionId: result.sessionId });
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
