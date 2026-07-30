export type ChatAuthorRole =
	| 'broadcaster'
	| 'moderator'
	| 'vip'
	| 'subscriber'
	| 'viewer';

export interface MessageWeightInput {
	createdAt: Date;
	now: Date;
	windowSeconds: number;
	role: ChatAuthorRole;
	subscriberTier: number;
	isFounder: boolean;
	isVerified: boolean;
	accountCreatedAt: Date | null;
}

export interface HypeThresholds {
	t1: number;
	t2: number;
	t3: number;
}

export const DEFAULT_THRESHOLDS: HypeThresholds = {
	t1: 15,
	t2: 60,
	t3: 180
};

const ROLE_WEIGHTS: Record<ChatAuthorRole, number> = {
	broadcaster: 5,
	moderator: 3,
	vip: 2,
	subscriber: 1.2,
	viewer: 1
};

export function resolveAuthorRole(input: {
	isBroadcaster: boolean;
	isModerator: boolean;
	isVip: boolean;
	isSubscriber: boolean;
}): ChatAuthorRole {
	if (input.isBroadcaster) return 'broadcaster';
	if (input.isModerator) return 'moderator';
	if (input.isVip) return 'vip';
	if (input.isSubscriber) return 'subscriber';
	return 'viewer';
}

function subscriberBoost(tier: number, isFounder: boolean): number {
	if (isFounder) return 1.75;
	if (tier >= 3) return 1.5;
	if (tier === 2) return 1.25;
	if (tier === 1) return 1.1;
	return 1;
}

function tenureMultiplier(accountCreatedAt: Date | null, now: Date): number {
	if (!accountCreatedAt) return 1;
	const days = Math.max(0, (now.getTime() - accountCreatedAt.getTime()) / 86_400_000);
	const mult = 1 + Math.log10(1 + days / 30) * 0.3;
	return Math.min(2, mult);
}

function recencyMultiplier(ageSeconds: number, windowSeconds: number): number {
	if (windowSeconds <= 0) return 1;
	const ratio = Math.min(1, Math.max(0, ageSeconds / windowSeconds));
	return 0.2 + 0.8 * (1 - ratio);
}

export function messageWeight(input: MessageWeightInput): number {
	const ageSeconds = Math.max(0, (input.now.getTime() - input.createdAt.getTime()) / 1000);
	const roleWeight = ROLE_WEIGHTS[input.role];
	const subBoost = subscriberBoost(input.subscriberTier, input.isFounder);
	const verifiedBoost = input.isVerified ? 1.1 : 1;
	const tenure = tenureMultiplier(input.accountCreatedAt, input.now);
	const recency = recencyMultiplier(ageSeconds, input.windowSeconds);
	return roleWeight * subBoost * verifiedBoost * tenure * recency;
}

export function resolveScoreState(score: number, thresholds: HypeThresholds = DEFAULT_THRESHOLDS): 'idle' | 'active' | 'hyped' | 'feral' {
	if (score >= thresholds.t3) return 'feral';
	if (score >= thresholds.t2) return 'hyped';
	if (score >= thresholds.t1) return 'active';
	return 'idle';
}

export function computeWindowScore(
	messages: MessageWeightInput[],
	now: Date,
	windowSeconds: number
): number {
	return messages.reduce((total, message) => {
		const ageSeconds = (now.getTime() - message.createdAt.getTime()) / 1000;
		if (ageSeconds > windowSeconds) return total;
		return total + messageWeight({ ...message, now, windowSeconds });
	}, 0);
}
