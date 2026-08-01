import type { HypeState } from './studio-config';
import { previewScoreForState } from './preview-score-for-state';

export interface DemoChatLine {
	id: string;
	user: string;
	text: string;
	badge: 'mod' | 'sub' | 'vip' | null;
}

const CHAT_BY_STATE: Record<HypeState, Omit<DemoChatLine, 'id'>[]> = {
	idle: [
		{ user: 'chill_kiwi', text: 'hey chat, just hopped in', badge: null },
		{ user: 'mod_mira', text: 'welcome! drop a follow if you are new', badge: 'mod' },
		{ user: 'lurker42', text: 'good vibes today', badge: null },
		{ user: 'tea_time', text: 'what game next?', badge: 'sub' },
		{ user: 'soft_ping', text: 'pet looks cozy', badge: null },
		{ user: 'lurker42', text: 'brb snack run', badge: null }
	],
	active: [
		{ user: 'clip_hunter', text: 'that play was clean', badge: null },
		{ user: 'mod_mira', text: 'GG chat keep it up', badge: 'mod' },
		{ user: 'sub_nova', text: "LET'S GOOO", badge: 'sub' },
		{ user: 'vip_jade', text: 'energy rising', badge: 'vip' },
		{ user: 'react_ray', text: 'pet looking awake now', badge: null },
		{ user: 'clip_hunter', text: 'another clean clip?', badge: null },
		{ user: 'tea_time', text: 'chat waking up', badge: 'sub' }
	],
	hyped: [
		{ user: 'hype_train', text: 'HYPE TRAIN BOARDING', badge: 'sub' },
		{ user: 'mod_mira', text: 'subs flying — stay wholesome', badge: 'mod' },
		{ user: 'gift_king', text: 'gifted 5 subs!', badge: 'sub' },
		{ user: 'vip_jade', text: 'PET IS LIT', badge: 'vip' },
		{ user: 'spam_free', text: 'POG POG POG', badge: null },
		{ user: 'clip_hunter', text: 'clip that NOW', badge: null },
		{ user: 'react_ray', text: 'meter climbing fast', badge: null },
		{ user: 'sub_nova', text: 'MORE MORE MORE', badge: 'sub' }
	],
	feral: [
		{ user: 'chaos_cat', text: 'AAAAAAAAAAAA', badge: null },
		{ user: 'mod_mira', text: 'FERAL MODE — chat go wild', badge: 'mod' },
		{ user: 'raid_boss', text: 'RAID INCOMING 200', badge: 'vip' },
		{ user: 'gift_king', text: 'ANOTHER 10 GIFTS', badge: 'sub' },
		{ user: 'hype_train', text: 'PET BROKE THE METER', badge: 'sub' },
		{ user: 'vip_jade', text: 'this is peak stream', badge: 'vip' },
		{ user: 'react_ray', text: "I CAN'T BREATHE", badge: null },
		{ user: 'chaos_cat', text: 'GO GO GO GO', badge: null },
		{ user: 'spam_free', text: 'CHAT IS BROKEN', badge: null }
	]
};

export function demoChatForState(state: HypeState): DemoChatLine[] {
	return CHAT_BY_STATE[state].map((line, index) => ({
		...line,
		id: `${state}-${index}`
	}));
}

export function demoScoreForState(
	state: HypeState,
	levels: Parameters<typeof previewScoreForState>[1]
): number {
	return previewScoreForState(state, levels);
}

const DEMO_STATE_LABELS: Record<HypeState, string> = {
	idle: 'Idle',
	active: 'Active',
	hyped: 'Hyped',
	feral: 'Feral'
};

export function demoStateLabel(state: HypeState): string {
	return DEMO_STATE_LABELS[state];
}
