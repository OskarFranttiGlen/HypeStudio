import { getKickApiBaseUrl } from '$lib/server/env';
import type { KickChannelVideo } from '$lib/kick/vod-link';
import type {
	KickApiListResponse,
	KickChannel,
	KickEventSubscription,
	KickLivestream,
	KickUser
} from '$lib/server/kick/types';

async function kickFetch<T>(path: string, accessToken: string, init?: RequestInit): Promise<T> {
	const base = getKickApiBaseUrl().replace(/\/$/, '');
	const response = await fetch(`${base}${path}`, {
		...init,
		headers: {
			Accept: 'application/json',
			'Content-Type': 'application/json',
			Authorization: `Bearer ${accessToken}`,
			...(init?.headers ?? {})
		}
	});

	if (!response.ok) {
		const body = await response.text();
		throw new Error(`Kick API ${path} failed (${response.status}): ${body}`);
	}

	return (await response.json()) as T;
}

export async function fetchKickCurrentUser(accessToken: string): Promise<KickUser> {
	const payload = await kickFetch<KickApiListResponse<KickUser>>('/public/v1/users', accessToken);
	const user = payload.data?.[0];
	if (!user) throw new Error('Kick user payload missing');
	return user;
}

export async function fetchKickChannel(accessToken: string): Promise<KickChannel> {
	const payload = await kickFetch<KickApiListResponse<KickChannel>>(
		'/public/v1/channels',
		accessToken
	);
	const channel = payload.data?.[0];
	if (!channel) throw new Error('Kick channel payload missing');
	return channel;
}

/** Best-effort VOD list from kick.com public site API (not part of Kick Dev API). */
export async function fetchKickChannelVideos(channelSlug: string): Promise<KickChannelVideo[]> {
	const response = await fetch(
		`https://kick.com/api/v2/channels/${encodeURIComponent(channelSlug)}/videos`,
		{ headers: { Accept: 'application/json' } }
	);

	if (!response.ok) {
		const body = await response.text();
		throw new Error(`Kick channel videos failed (${response.status}): ${body}`);
	}

	const payload = (await response.json()) as {
		videos?: KickChannelVideo[];
		data?: KickChannelVideo[];
	};
	return payload.videos ?? payload.data ?? [];
}

export async function fetchKickLivestreams(
	accessToken: string,
	broadcasterUserId: number
): Promise<KickLivestream[]> {
	const payload = await kickFetch<KickApiListResponse<KickLivestream>>(
		`/public/v1/users/livestreams?user_id=${broadcasterUserId}`,
		accessToken
	);
	return payload.data ?? [];
}

const KICK_WEBHOOK_EVENTS = [
	{ name: 'chat.message.sent', version: 1 },
	{ name: 'livestream.status.updated', version: 1 }
] as const;

export async function subscribeKickWebhookEvents(
	accessToken: string,
	broadcasterUserId?: number
): Promise<KickEventSubscription[]> {
	const body: Record<string, unknown> = {
		method: 'webhook',
		events: KICK_WEBHOOK_EVENTS.map((event) => ({ ...event }))
	};
	if (broadcasterUserId) body.broadcaster_user_id = broadcasterUserId;

	const payload = await kickFetch<KickApiListResponse<KickEventSubscription>>(
		'/public/v1/events/subscriptions',
		accessToken,
		{ method: 'POST', body: JSON.stringify(body) }
	);
	return payload.data ?? [];
}

/** @deprecated Use subscribeKickWebhookEvents */
export async function subscribeKickChatEvents(
	accessToken: string,
	broadcasterUserId?: number
): Promise<KickEventSubscription[]> {
	return subscribeKickWebhookEvents(accessToken, broadcasterUserId);
}

export async function listKickEventSubscriptions(
	accessToken: string,
	broadcasterUserId?: number
): Promise<KickEventSubscription[]> {
	const query = broadcasterUserId ? `?broadcaster_user_id=${broadcasterUserId}` : '';
	const payload = await kickFetch<KickApiListResponse<KickEventSubscription>>(
		`/public/v1/events/subscriptions${query}`,
		accessToken
	);
	return payload.data ?? [];
}
