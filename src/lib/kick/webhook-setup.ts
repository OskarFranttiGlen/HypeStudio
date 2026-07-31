export const KICK_WEBHOOK_PORTAL_URL = 'https://hypestudio.vercel.app/api/webhooks/kick';

export const WEBHOOK_SETUP_STEPS = [
	`Kick Developer Portal → Webhooks → set URL to ${KICK_WEBHOOK_PORTAL_URL}`,
	'Sign out, then sign in with Kick (scopes must include events:subscribe)',
	'Return to Profile → Connect webhooks, or reload the dashboard'
] as const;

export function webhookBadgeTitle(connected: boolean): string {
	if (connected) return 'Kick chat + livestream webhooks subscribed';
	return `Kick webhooks missing. ${WEBHOOK_SETUP_STEPS.join(' · ')}`;
}

export function webhookProfileHint(connected: boolean): string {
	if (connected) return 'Subscribed to chat.message.sent and livestream.status.updated';
	return WEBHOOK_SETUP_STEPS.join(' → ');
}
