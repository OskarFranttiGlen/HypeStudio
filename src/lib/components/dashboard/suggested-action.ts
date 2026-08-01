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
		title: 'Welcome a first-time chatter',
		detail: 'Quiet room — spot a new name, say hey, ask what brought them in.'
	},
	active: {
		eyebrow: 'Suggested action',
		title: 'Start a debate in chat',
		detail: 'Energy’s warming — drop a hot take or A/B question and let them argue.'
	},
	hyped: {
		eyebrow: 'Suggested action',
		title: 'Spotlight the loudest chatter',
		detail: 'Wave is rolling — name who carried it, then stack a short sub / kick goal.'
	},
	feral: {
		eyebrow: 'Suggested action',
		title: 'Clip the chaos & call winners',
		detail: 'Peak spike — hit clip, shout the room, drop the exclusive codes if unlocked.'
	}
};

/** Pick a streamer-facing action for the current hype band. */
export function suggestedActionForState(state: HypeState): SuggestedAction {
	return BY_STATE[state];
}
