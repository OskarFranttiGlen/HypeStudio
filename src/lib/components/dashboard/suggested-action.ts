import type { HypeState } from './studio-config';

/** Lucide icon keys rendered by SuggestedActionIcon. */
export type SuggestedActionIconId =
	| 'wave'
	| 'megaphone'
	| 'hand'
	| 'scroll'
	| 'messages'
	| 'user'
	| 'sparkles'
	| 'target'
	| 'clapperboard'
	| 'trophy'
	| 'flame';

export interface SuggestedActionItem {
	id: string;
	icon: SuggestedActionIconId;
	title: string;
	detail: string;
}

export interface SuggestedAction {
	eyebrow: string;
	hint: string;
	insightLabel: string;
	insight: string;
	insightIcon: SuggestedActionIconId;
	actions: SuggestedActionItem[];
}

function bundle(
	insightIcon: SuggestedActionIconId,
	insight: string,
	actions: SuggestedActionItem[]
): SuggestedAction {
	return {
		eyebrow: 'Suggested actions',
		hint: 'Tap to act',
		insightLabel: 'AI insight',
		insight,
		insightIcon,
		actions
	};
}

const BY_STATE: Record<HypeState, SuggestedAction> = {
	idle: bundle('wave', 'Quiet room — a first-time chatter just showed up.', [
		{
			id: 'welcome',
			icon: 'megaphone',
			title: 'Welcome a first-time chatter',
			detail: 'Greet them by name in chat'
		},
		{
			id: 'intro',
			icon: 'hand',
			title: 'Introduce yourself',
			detail: "Quick 'who am I / what is this'"
		},
		{
			id: 'recap',
			icon: 'scroll',
			title: 'Recap the stream',
			detail: 'Catch newcomers up in 20s'
		}
	]),
	active: bundle('sparkles', "Energy's warming — chat wants a spark.", [
		{
			id: 'debate',
			icon: 'messages',
			title: 'Start a debate in chat',
			detail: 'Drop a hot take or A/B question'
		},
		{
			id: 'regular',
			icon: 'user',
			title: 'Call out a regular',
			detail: 'Name someone grinding in chat'
		},
		{
			id: 'tease',
			icon: 'target',
			title: 'Tease the next bit',
			detail: "Preview what's coming in 30s"
		}
	]),
	hyped: bundle('flame', 'Wave is rolling — someone carried this spike.', [
		{
			id: 'spotlight',
			icon: 'megaphone',
			title: 'Spotlight the loudest chatter',
			detail: 'Name who carried it, then stack a goal'
		},
		{
			id: 'goal',
			icon: 'target',
			title: 'Stack a short goal',
			detail: 'Sub / kick goal while the room is hot'
		},
		{
			id: 'ride',
			icon: 'sparkles',
			title: 'Keep the bit going',
			detail: "Don't reset mid-hype"
		}
	]),
	feral: bundle('clapperboard', 'Peak spike — clip window is open.', [
		{
			id: 'clip',
			icon: 'clapperboard',
			title: 'Clip the chaos',
			detail: 'Hit clip, shout the room'
		},
		{
			id: 'winners',
			icon: 'trophy',
			title: 'Call the winners',
			detail: 'Drop exclusive codes if unlocked'
		},
		{
			id: 'encore',
			icon: 'flame',
			title: 'Ride the energy',
			detail: 'One more beat before cool-down'
		}
	])
};

/** Pick streamer-facing insight + actions for the current hype band. */
export function suggestedActionForState(state: HypeState): SuggestedAction {
	return BY_STATE[state];
}
