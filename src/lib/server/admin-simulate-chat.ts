import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/database.types';
import { bootstrapSimSession } from './admin-simulate-hype';
import { recomputeSessionHype } from './hype-recompute';
import {
	generateMockChatBatch,
	type MockChatScenario,
	type MockChatSender
} from './admin-mock-chat';

export interface SimulateChatInput {
	authUserId: string;
	username: string;
	scenario: MockChatScenario;
	count?: number;
}

export type SimulateChatResult =
	| {
			ok: true;
			sessionId: string;
			score: number;
			state: string;
			spike: boolean;
			messagesSent: number;
			channelBootstrapped: boolean;
	  }
	| {
			ok: false;
			error: 'invalid_scenario' | 'database_permission_denied' | 'bootstrap_failed';
			step?: 'channel' | 'session';
			detail?: string;
	  };

function userRowFromSender(sender: MockChatSender, lastSeenAt: string) {
	return {
		kick_user_id: String(sender.user_id),
		username: sender.username,
		display_name: sender.username,
		is_broadcaster: sender.is_broadcaster ?? false,
		is_moderator: sender.is_moderator ?? false,
		is_vip: sender.is_vip ?? false,
		subscriber_tier: sender.is_subscribed ? (sender.subscriber_tier ?? 1) : 0,
		is_founder: sender.is_founder ?? false,
		is_verified: sender.is_verified ?? false,
		...(sender.account_created_at ? { account_created_at: sender.account_created_at } : {}),
		last_seen_at: lastSeenAt
	};
}

/**
 * Inject a batch of mock Kick chat messages for a demo scenario through the
 * real hype engine. Clears any pinned simulate hold so the weighted recompute
 * drives the overlay live via Realtime.
 */
export async function simulateChatForUser(
	admin: SupabaseClient<Database>,
	input: SimulateChatInput
): Promise<SimulateChatResult> {
	if (!['calm', 'active', 'hyped', 'feral'].includes(input.scenario)) {
		return { ok: false, error: 'invalid_scenario' };
	}

	const boot = await bootstrapSimSession(admin, input.authUserId, input.username);
	if (!boot.ok) {
		return {
			ok: false,
			error: boot.error,
			step:
				boot.step === 'auth' || boot.step === 'user' || boot.step === 'channel'
					? 'channel'
					: 'session',
			...(boot.detail ? { detail: boot.detail } : {})
		};
	}

	const now = new Date();
	const batch = generateMockChatBatch(input.scenario, boot.channelId, now, input.count);

	// Clear any pinned simulate hold so recompute is free to update hype_states.
	await admin
		.from('hype_states')
		.update({ simulated_until: null })
		.eq('session_id', boot.sessionId);

	const uniqueSenders = new Map<number, MockChatSender>();
	for (const message of batch) uniqueSenders.set(message.sender.user_id, message.sender);

	if (uniqueSenders.size > 0) {
		const userRows = [...uniqueSenders.values()].map((sender) =>
			userRowFromSender(sender, now.toISOString())
		);
		await admin.from('users').upsert(userRows, { onConflict: 'kick_user_id' });
	}

	const messageRows = batch.map((message) => ({
		session_id: boot.sessionId,
		kick_message_id: message.event.message_id ?? null,
		author_user_id: String(message.sender.user_id),
		content: message.content,
		created_at: message.createdAt,
		raw: message.event as Database['public']['Tables']['messages']['Insert']['raw']
	}));

	if (messageRows.length > 0) {
		await admin.from('messages').insert(messageRows);
	}

	const hype = await recomputeSessionHype(admin, boot.sessionId, now);

	return {
		ok: true,
		sessionId: hype.sessionId,
		score: hype.score,
		state: hype.state,
		spike: hype.spike,
		messagesSent: batch.length,
		channelBootstrapped: boot.bootstrapped
	};
}
