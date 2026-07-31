import { describe, expect, it } from 'vitest';
import { webhookBadgeTitle, webhookProfileHint, WEBHOOK_SETUP_STEPS } from './webhook-setup';

describe('webhook-setup copy', () => {
	it('lists setup steps for disconnected webhooks', () => {
		expect(WEBHOOK_SETUP_STEPS.length).toBeGreaterThanOrEqual(2);
		expect(webhookBadgeTitle(false)).toContain('events:subscribe');
		expect(webhookProfileHint(false)).toContain('Kick Developer Portal');
	});

	it('describes connected webhooks without setup steps', () => {
		expect(webhookBadgeTitle(true)).toContain('subscribed');
		expect(webhookProfileHint(true)).not.toContain('Sign out');
	});
});
