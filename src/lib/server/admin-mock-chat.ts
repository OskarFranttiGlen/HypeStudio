import type { KickChatMessageEvent, KickChatSender } from '$lib/server/kick/types';
import { type MockChatScenario } from '$lib/admin/mock-chat-scenarios';
import {
	computeWindowScore,
	DEFAULT_THRESHOLDS,
	resolveAuthorRole,
	resolveScoreState,
	type HypeThresholds,
	type MessageWeightInput
} from '$lib/hype-engine/score';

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
	/** Fraction of messages from each role bucket. Must sum to ~1. */
	mix: { viewer: number; subscriber: number; moderator: number; founder: number };
	content: string[];
}

/** Stagger between mock messages (ms). Dense enough that large waves stay in-window. */
export const MOCK_CHAT_STAGGER_MS = 50;

const SCENARIO_PLANS: Record<MockChatScenario, ScenarioPlan> = {
	calm: {
		count: 6,
		mix: { viewer: 1, subscriber: 0, moderator: 0, founder: 0 },
		content: ['hey', 'nice', 'cool stream', 'first time here', 'gl hf', 'o7']
	},
	active: {
		count: 20,
		mix: { viewer: 0.5, subscriber: 0.4, moderator: 0.1, founder: 0 },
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
		count: 45,
		mix: { viewer: 0.2, subscriber: 0.3, moderator: 0.4, founder: 0.1 },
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
		count: 70,
		mix: { viewer: 0.05, subscriber: 0.15, moderator: 0.5, founder: 0.3 },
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

export function scenarioDefaultCount(scenario: MockChatScenario): number {
	return SCENARIO_PLANS[scenario].count;
}

/** Max messages that still fit inside a scoring window at MOCK_CHAT_STAGGER_MS. */
export function maxCountForWindow(windowSeconds: number): number {
	return Math.max(1, Math.floor((windowSeconds * 1000) / MOCK_CHAT_STAGGER_MS));
}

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

/** Convert mock messages into weight inputs for the real scoring engine. */
export function mockMessagesToWeightInputs(
	messages: MockChatMessage[],
	now: Date,
	windowSeconds: number
): MessageWeightInput[] {
	return messages.map((message) => ({
		createdAt: new Date(message.createdAt),
		now,
		windowSeconds,
		role: resolveAuthorRole({
			isBroadcaster: message.sender.is_broadcaster ?? false,
			isModerator: message.sender.is_moderator ?? false,
			isVip: message.sender.is_vip ?? false,
			isSubscriber: message.sender.is_subscribed ?? false
		}),
		subscriberTier: message.sender.subscriber_tier ?? 0,
		isFounder: message.sender.is_founder ?? false,
		isVerified: message.sender.is_verified ?? false,
		accountCreatedAt: message.sender.account_created_at
			? new Date(message.sender.account_created_at)
			: null
	}));
}

/** Score a mock batch with the real weighted engine (for tests + demos). */
export function scoreMockChatBatch(
	messages: MockChatMessage[],
	now: Date,
	windowSeconds = 30,
	thresholds: HypeThresholds = DEFAULT_THRESHOLDS
): { score: number; state: ReturnType<typeof resolveScoreState> } {
	const score = computeWindowScore(
		mockMessagesToWeightInputs(messages, now, windowSeconds),
		now,
		windowSeconds
	);
	return { score, state: resolveScoreState(score, thresholds) };
}

/**
 * Generate a batch of mock Kick chat messages for a demo scenario.
 * Timestamps are staggered backwards from `now` so every message lands inside
 * the hype scoring window. Counts/mixes are calibrated against the real
 * weighted engine for default thresholds (t1=15, t2=60, t3=180, window=30s).
 */
export function generateMockChatBatch(
	scenario: MockChatScenario,
	channelId: string,
	now: Date,
	countOverride?: number,
	windowSeconds = 30
): MockChatMessage[] {
	const plan = SCENARIO_PLANS[scenario];
	const maxCount = maxCountForWindow(windowSeconds);
	const count = Math.min(countOverride ?? plan.count, maxCount);

	const roles: Array<'viewer' | 'subscriber' | 'moderator' | 'founder'> = [];
	for (const role of ['viewer', 'subscriber', 'moderator', 'founder'] as const) {
		const n = roundCount(plan.mix[role], count);
		for (let i = 0; i < n; i++) roles.push(role);
	}
	while (roles.length < count) roles.push('viewer');

	const messages: MockChatMessage[] = [];
	const nonce = `${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`;
	for (let i = 0; i < count; i++) {
		const role = roles[i]!;
		const sender = senderForRole(role, i);
		const createdAt = new Date(now.getTime() - i * MOCK_CHAT_STAGGER_MS).toISOString();
		const content = pickContent(plan.content, i);
		messages.push({
			createdAt,
			sender,
			content,
			event: {
				message_id: `demo-${nonce}-${i}`,
				broadcaster: { user_id: Number(channelId) || 900000001 },
				sender: toKickSender(sender),
				content,
				created_at: createdAt
			}
		});
	}
	return messages;
}
