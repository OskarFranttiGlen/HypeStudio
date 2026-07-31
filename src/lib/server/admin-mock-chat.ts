import type { KickChatMessageEvent, KickChatSender } from '$lib/server/kick/types';
import { type MockChatScenario } from '$lib/admin/mock-chat-scenarios';

export { MOCK_CHAT_SCENARIOS, type MockChatScenario } from '$lib/admin/mock-chat-scenarios';

export interface MockChatSender {
	user_id: number;
	username: string;
	is_broadcaster?: boolean;
	is_moderator?: boolean;
	is_vip?: boolean;
	is_subscribed?: boolean;
	subscriber_tier?: number;
	is_founder?: boolean;
	is_verified?: boolean;
	account_created_at?: string;
}

export interface MockChatMessage {
	/** Kick chat message event shape, ready to feed into ingestChatMessage. */
	event: KickChatMessageEvent;
	/** ISO timestamp used for both message and sender last_seen. */
	createdAt: string;
	sender: MockChatSender;
	content: string;
}

interface ScenarioPlan {
	count: number;
	/** Fraction of messages from each role bucket. Must sum to 1. */
	mix: { viewer: number; subscriber: number; moderator: number; founder: number };
	content: string[];
}

const SCENARIO_PLANS: Record<MockChatScenario, ScenarioPlan> = {
	calm: {
		count: 6,
		mix: { viewer: 1, subscriber: 0, moderator: 0, founder: 0 },
		content: ['hey', 'nice', 'cool stream', 'first time here', 'gl hf', 'o7']
	},
	active: {
		count: 24,
		mix: { viewer: 0.7, subscriber: 0.25, moderator: 0.05, founder: 0 },
		content: [
			'lets go',
			'pog',
			'easy clap',
			'no way',
			'L',
			'ggs',
			'actually cracked',
			'stream is fire'
		]
	},
	hyped: {
		count: 60,
		mix: { viewer: 0.55, subscriber: 0.3, moderator: 0.1, founder: 0.05 },
		content: [
			'LETS GOOOO',
			'CLUTCH',
			'insane play',
			'POG',
			'hype hype hype',
			'this is wild',
			'clip that',
			'🔥🔥🔥',
			'absolute cinema'
		]
	},
	feral: {
		count: 80,
		mix: { viewer: 0.35, subscriber: 0.3, moderator: 0.25, founder: 0.1 },
		content: [
			'LETS GOOOOOOO',
			'FERAL ARC',
			'CLUTCH OF THE CENTURY',
			'🔥🔥🔥🔥🔥',
			'peak stream',
			'unreal',
			'historic',
			'clip it clip it clip it',
			'ABSOLUTE CINEMA'
		]
	}
};

function roundCount(fraction: number, total: number): number {
	return Math.max(0, Math.round(fraction * total));
}

function senderForRole(
	role: 'viewer' | 'subscriber' | 'moderator' | 'founder',
	index: number
): MockChatSender {
	const base: MockChatSender = {
		user_id: 900_000_000 + index,
		username: `demo_${role}_${index}`
	};
	switch (role) {
		case 'viewer':
			return base;
		case 'subscriber':
			return { ...base, is_subscribed: true, subscriber_tier: 2 };
		case 'moderator':
			return {
				...base,
				is_moderator: true,
				is_subscribed: true,
				subscriber_tier: 3,
				is_verified: true
			};
		case 'founder':
			return {
				...base,
				is_subscribed: true,
				subscriber_tier: 3,
				is_founder: true,
				is_verified: true,
				account_created_at: '2020-01-01T00:00:00.000Z'
			};
	}
}

function toKickSender(sender: MockChatSender): KickChatSender {
	const badges: Array<{ type?: string }> = [];
	if (sender.is_broadcaster) badges.push({ type: 'broadcaster' });
	if (sender.is_moderator) badges.push({ type: 'moderator' });
	if (sender.is_vip) badges.push({ type: 'vip' });
	if (sender.is_subscribed) badges.push({ type: 'subscriber' });

	const out: KickChatSender = {
		user_id: sender.user_id,
		username: sender.username,
		identity: { badges }
	};
	if (sender.is_broadcaster !== undefined) out.is_broadcaster = sender.is_broadcaster;
	if (sender.is_moderator !== undefined) out.is_moderator = sender.is_moderator;
	if (sender.is_vip !== undefined) out.is_vip = sender.is_vip;
	if (sender.is_subscribed !== undefined) out.is_subscribed = sender.is_subscribed;
	return out;
}

function pickContent(pool: string[], i: number): string {
	return pool[i % pool.length]!;
}

/**
 * Generate a batch of mock Kick chat messages for a demo scenario.
 * Timestamps are staggered backwards from `now` so every message lands inside
 * the hype scoring window, guaranteeing the weighted engine crosses the
 * threshold for the chosen tier.
 */
export function generateMockChatBatch(
	scenario: MockChatScenario,
	channelId: string,
	now: Date,
	countOverride?: number
): MockChatMessage[] {
	const plan = SCENARIO_PLANS[scenario];
	const count = countOverride ?? plan.count;

	const roles: Array<'viewer' | 'subscriber' | 'moderator' | 'founder'> = [];
	for (const role of ['viewer', 'subscriber', 'moderator', 'founder'] as const) {
		const n = roundCount(plan.mix[role], count);
		for (let i = 0; i < n; i++) roles.push(role);
	}
	while (roles.length < count) roles.push('viewer');

	const messages: MockChatMessage[] = [];
	for (let i = 0; i < count; i++) {
		const role = roles[i]!;
		const sender = senderForRole(role, i);
		// Stagger 250ms apart going back from `now`, all within a 30s window.
		const createdAt = new Date(now.getTime() - i * 250).toISOString();
		const content = pickContent(plan.content, i);
		messages.push({
			createdAt,
			sender,
			content,
			event: {
				message_id: `demo-${now.getTime()}-${i}`,
				broadcaster: { user_id: Number(channelId) || 900000001 },
				sender: toKickSender(sender),
				content,
				created_at: createdAt
			}
		});
	}
	return messages;
}
