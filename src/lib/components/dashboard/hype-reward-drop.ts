import type { DemoChatLine } from './demo-stream-mock';
import type { HypeState } from './studio-config';
import { hypeStateRank } from '$lib/overlay/hype-spike';

/** Exclusive drop that unlocks once chat reaches a hype band. */
export interface ExclusiveRewardDrop {
	id: string;
	unlockState: Extract<HypeState, 'hyped' | 'feral'>;
	title: string;
	detail: string;
	code: string;
	slots: number;
}

export type RewardDropPhase = 'locked' | 'live';

export interface RewardDropView {
	phase: RewardDropPhase;
	eyebrow: string;
	title: string;
	detail: string;
	code: string | null;
	unlockState: Extract<HypeState, 'hyped' | 'feral'>;
	recipients: string[];
}

export const DEFAULT_REWARD_DROPS: Record<'hyped' | 'feral', ExclusiveRewardDrop> = {
	hyped: {
		id: 'drop-hyped-emote-pack',
		unlockState: 'hyped',
		title: 'Exclusive emote pack drop',
		detail: 'Hyped unlocked — exclusive codes land for lucky chatters.',
		code: 'HYPE-PIP-7K',
		slots: 3
	},
	feral: {
		id: 'drop-feral-badge',
		unlockState: 'feral',
		title: 'Feral exclusive badge drop',
		detail: 'Peak energy — rarer badges drop to the loudest chat.',
		code: 'FERAL-X9',
		slots: 5
	}
};

const RECIPIENT_POOL = [
	'clip_hunter',
	'sub_nova',
	'vip_jade',
	'gift_king',
	'hype_train',
	'react_ray',
	'chaos_cat',
	'raid_boss',
	'tea_time',
	'spam_free'
] as const;

function activeDropForState(state: HypeState): ExclusiveRewardDrop | null {
	if (state === 'feral') return DEFAULT_REWARD_DROPS.feral;
	if (state === 'hyped') return DEFAULT_REWARD_DROPS.hyped;
	return null;
}

/** True while an exclusive drop is live for the current hype band. */
export function isExclusiveDropLive(state: HypeState): boolean {
	return activeDropForState(state) !== null;
}

/** Pet sprite state to show while a drop is celebrating (matches unlock band). */
export function petStateForExclusiveDrop(state: HypeState): HypeState {
	const drop = activeDropForState(state);
	return drop?.unlockState ?? state;
}

/** Stable fake winners for simulation / Overview — same drop ⇒ same list. */
export function simulateExclusiveRecipients(drop: ExclusiveRewardDrop): string[] {
	const start =
		[...drop.id].reduce((sum, char) => sum + char.charCodeAt(0), 0) % RECIPIENT_POOL.length;
	const picks: string[] = [];
	for (let i = 0; i < drop.slots; i += 1) {
		const name = RECIPIENT_POOL[(start + i * 3) % RECIPIENT_POOL.length];
		if (name && !picks.includes(name)) picks.push(name);
	}
	return picks;
}

/** Streamer-facing Overview card model for the current hype band. */
export function rewardDropViewForState(state: HypeState): RewardDropView {
	const live = activeDropForState(state);
	if (live) {
		return {
			phase: 'live',
			eyebrow: 'Exclusive drop',
			title: live.title,
			detail: live.detail,
			code: live.code,
			unlockState: live.unlockState,
			recipients: simulateExclusiveRecipients(live)
		};
	}

	const next = DEFAULT_REWARD_DROPS.hyped;
	return {
		phase: 'locked',
		eyebrow: 'Exclusive drop',
		title: `Unlocks at ${next.unlockState === 'hyped' ? 'Hyped' : 'Feral'}`,
		detail: `Reach ${next.unlockState} to drop ${next.code} to chat.`,
		code: null,
		unlockState: next.unlockState,
		recipients: []
	};
}

/** Fire when simulation / live hype crosses into a reward tier. */
export function detectRewardUnlock(
	previous: HypeState,
	next: HypeState
): ExclusiveRewardDrop | null {
	if (hypeStateRank(next) <= hypeStateRank(previous)) return null;
	return activeDropForState(next);
}

/** Prepend drop announcement lines so Demo / Overview chat reflects unlocks. */
export function mergeChatWithRewardDrops(
	state: HypeState,
	base: readonly DemoChatLine[]
): DemoChatLine[] {
	const drop = activeDropForState(state);
	if (!drop) return [...base];

	const recipients = simulateExclusiveRecipients(drop);
	const announce: DemoChatLine[] = [
		{
			id: `${drop.id}-announce`,
			user: 'HypeStudio',
			text: `EXCLUSIVE DROP ${drop.code} — ${drop.slots} codes flying`,
			badge: 'mod'
		},
		{
			id: `${drop.id}-winners`,
			user: 'mod_mira',
			text: `Winners: ${recipients.join(', ')} — check DMs`,
			badge: 'mod'
		}
	];
	return [...announce, ...base];
}
