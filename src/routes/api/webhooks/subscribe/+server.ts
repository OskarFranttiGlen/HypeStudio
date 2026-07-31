import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { isAuthBypassEnabled } from '$lib/server/auth-bypass';
import { ensureChannelWebhooks } from '$lib/server/kick/ensure-channel-webhooks';
import { getProviderAccessToken } from '$lib/server/kick/identity';
import { createSupabaseAdminClient } from '$lib/server/supabase-admin';

export const POST: RequestHandler = async ({ locals }) => {
	if (isAuthBypassEnabled()) {
		return json({ ok: true, bypass: true, webhookSubscriptionId: null });
	}

	const {
		data: { user }
	} = await locals.supabase.auth.getUser();
	if (!user) throw error(401, 'Unauthorized');

	const {
		data: { session }
	} = await locals.supabase.auth.getSession();
	const providerAccessToken = getProviderAccessToken(session);

	const admin = createSupabaseAdminClient();
	const { data: channel } = await admin
		.from('channels')
		.select('kick_channel_id, kick_access_token, webhook_subscription_id')
		.eq('auth_user_id', user.id)
		.maybeSingle();

	if (!channel) throw error(404, 'Channel not provisioned');

	const webhookSubscriptionId = await ensureChannelWebhooks(admin, channel, providerAccessToken);

	return json({
		ok: Boolean(webhookSubscriptionId),
		webhookSubscriptionId,
		needsSignIn: !webhookSubscriptionId && !providerAccessToken && !channel.kick_access_token
	});
};
