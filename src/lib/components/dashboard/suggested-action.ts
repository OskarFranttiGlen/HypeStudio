import type { HypeState } from './studio-config';

export interface SuggestedAction {
	/** Short label for the current beat. */
	eyebrow: string;
	/** Imperative action the streamer can take now. */
	title: string;
	/** One-line why / how. */
	detail: string;
}

const BY_STATE: Record<HypeState, SuggestedAction> = {
	idle: {
		eyebrow: 'Suggested action',
		title: 'Drop a chat prompt',
		detail: 'Room is quiet — ask a question or start a poll to wake people up.'
	},
	active: {
		eyebrow: 'Suggested action',
		title: 'Call out chat',
		detail: 'Energy is rising — name a chatter or lean into the topic they’re on.'
	},
	hyped: {
		eyebrow: 'Suggested action',
		title: 'Push a micro-goal',
		detail: 'Wave is strong — shout out gifters or set a short sub / kick goal.'
	},
	feral: {
		eyebrow: 'Suggested action',
		title: 'Clip it & thank the room',
		detail: 'Peak moment — hit clip, call the raid or giveaway, ride the spike.'
	}
};

/** Pick a streamer-facing action for the current hype band. */
export function suggestedActionForState(state: HypeState): SuggestedAction {
	return BY_STATE[state];
}
