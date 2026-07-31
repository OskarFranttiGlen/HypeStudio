import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/database.types';
import { bootstrapSimSession } from './admin-simulate-hype';
import { recomputeSessionHype } from './hype-recompute';
import { triggerSentimentOnSpike } from './sentiment/pipeline';
import {
	generateMockChatBatch,
	scenarioDefaultCount,
	type MockChatScenario,
	type MockChatSender
} from './admin-mock-chat';
import { databasePermissionHint, isDatabasePermissionError } from './database-permission';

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
			step?: 'channel' | 'session' | 'messages' | 'users' | 'hype_state';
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

function dbFailure(
	step: 'messages' | 'users' | 'hype_state',
	error: { message: string; code?: string } | null | undefined
): Extract<SimulateChatResult, { ok: false }> {
	if (isDatabasePermissionError(error)) {
		return {
			ok: false,
			error: 'database_permission_denied',
			step,
			detail: databasePermissionHint()
		};
	}
	return {
		ok: false,
		error: 'bootstrap_failed',
		step,
		...(error?.message ? { detail: error.message } : {})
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
	const count = input.count ?? scenarioDefaultCount(input.scenario);
	const batch = generateMockChatBatch(input.scenario, boot.channelId, now, count);

	const { error: holdError } = await admin
		.from('hype_states')
		.update({ simulated_until: null })
		.eq('session_id', boot.sessionId);

	if (holdError) return dbFailure('hype_state', holdError);

	const uniqueSenders = new Map<number, MockChatSender>();
	for (const message of batch) uniqueSenders.set(message.sender.user_id, message.sender);

	if (uniqueSenders.size > 0) {
		const userRows = [...uniqueSenders.values()].map((sender) =>
			userRowFromSender(sender, now.toISOString())
		);
		const { error: userError } = await admin
			.from('users')
			.upsert(userRows, { onConflict: 'kick_user_id' });
		if (userError) return dbFailure('users', userError);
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
		const { error: messageError } = await admin.from('messages').insert(messageRows);
		if (messageError) return dbFailure('messages', messageError);
	}

	const hype = await recomputeSessionHype(admin, boot.sessionId, now);

	void triggerSentimentOnSpike(admin, {
		sessionId: hype.sessionId,
		score: hype.score,
		state: hype.state,
		spike: hype.spike
	}).catch((error: unknown) => {
		console.error('sentiment pipeline failed after chat sim', error);
	});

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
