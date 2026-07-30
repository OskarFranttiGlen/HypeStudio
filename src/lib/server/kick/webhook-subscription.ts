import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/database.types';
import { listKickEventSubscriptions, subscribeKickWebhookEvents } from '$lib/server/kick/client';

export async function ensureKickWebhookSubscription(
	supabase: SupabaseClient<Database>,
	channelId: string,
	accessToken: string
): Promise<string | null> {
	const broadcasterUserId = Number(channelId);
	const existing = await listKickEventSubscriptions(accessToken, broadcasterUserId);
	const chatSub = existing.find(
		(sub) => sub.name === 'chat.message.sent' || sub.event === 'chat.message.sent'
	);
	let webhookSubscriptionId = chatSub?.subscription_id ?? chatSub?.id ?? null;

	if (!webhookSubscriptionId) {
		const created = await subscribeKickWebhookEvents(accessToken, broadcasterUserId);
		const createdSub = created.find(
			(sub) => sub.name === 'chat.message.sent' || sub.event === 'chat.message.sent'
		);
		webhookSubscriptionId = createdSub?.subscription_id ?? createdSub?.id ?? null;
	}

	if (webhookSubscriptionId) {
		await supabase
			.from('channels')
			.update({ webhook_subscription_id: webhookSubscriptionId })
			.eq('kick_channel_id', channelId);
	}

	return webhookSubscriptionId;
}
