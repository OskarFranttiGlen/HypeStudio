import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/database.types';
import { encryptToken } from '$lib/server/crypto/token-cipher';
import { getChannelAccessToken } from '$lib/server/kick/access-token';
import { ensureKickWebhookSubscription } from '$lib/server/kick/webhook-subscription';

export interface ChannelWebhookRow {
	kick_channel_id: string;
	kick_access_token: string | null;
	webhook_subscription_id: string | null;
}

export function resolveKickAccessToken(
	storedEncryptedToken: string | null,
	providerAccessToken: string | null
): string | null {
	return providerAccessToken ?? getChannelAccessToken({ kick_access_token: storedEncryptedToken });
}

export async function ensureChannelWebhooks(
	supabase: SupabaseClient<Database>,
	channel: ChannelWebhookRow,
	providerAccessToken: string | null
): Promise<string | null> {
	if (channel.webhook_subscription_id) return channel.webhook_subscription_id;

	const accessToken = resolveKickAccessToken(channel.kick_access_token, providerAccessToken);
	if (!accessToken) return null;

	if (providerAccessToken) {
		await supabase
			.from('channels')
			.update({ kick_access_token: encryptToken(providerAccessToken) })
			.eq('kick_channel_id', channel.kick_channel_id);
	}

	try {
		return await ensureKickWebhookSubscription(supabase, channel.kick_channel_id, accessToken);
	} catch {
		return null;
	}
}
