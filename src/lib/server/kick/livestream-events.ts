import type { KickLivestreamStatusEvent } from '$lib/server/kick/types';

function readRecord(value: unknown): Record<string, unknown> | null {
	return value && typeof value === 'object' && !Array.isArray(value)
		? (value as Record<string, unknown>)
		: null;
}

function readString(value: unknown): string | null {
	return typeof value === 'string' && value.length > 0 ? value : null;
}

function readNumber(value: unknown): number | null {
	return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function readBoolean(value: unknown): boolean | undefined {
	return typeof value === 'boolean' ? value : undefined;
}

export function parseLivestreamStatusEvent(
	body: Record<string, unknown>
): KickLivestreamStatusEvent {
	const nested = readRecord(body.data) ?? body;
	const event: KickLivestreamStatusEvent = {};
	const broadcaster = readRecord(nested.broadcaster) ?? readRecord(body.broadcaster);
	if (broadcaster) event.broadcaster = broadcaster;
	const isLive = readBoolean(nested.is_live) ?? readBoolean(body.is_live);
	if (isLive !== undefined) event.is_live = isLive;
	const startedAt = readString(nested.started_at) ?? readString(body.started_at);
	if (startedAt) event.started_at = startedAt;
	const endedAt = readString(nested.ended_at) ?? readString(body.ended_at);
	if (endedAt) event.ended_at = endedAt;
	return event;
}

export function resolveChannelIdFromLivestreamEvent(
	event: KickLivestreamStatusEvent
): string | null {
	const broadcasterId = readNumber(event.broadcaster?.user_id);
	return broadcasterId ? String(broadcasterId) : null;
}
