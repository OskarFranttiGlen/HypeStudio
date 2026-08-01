/** Planned product ideas shown on the Future enhancements dashboard tab. */

import type { Component } from 'svelte';
import {
	Gauge,
	Gift,
	ScanSearch,
	SlidersHorizontal,
	Sparkles,
	Swords,
	Upload
} from '@lucide/svelte';

type EnhancementIcon = Component<{
	size?: number;
	strokeWidth?: number;
	class?: string;
	'aria-hidden'?: boolean | 'true';
}>;

export type FutureEnhancementMockId =
	'interactive' | 'states' | 'upload' | 'avatars-meters' | 'battles' | 'custom';

export interface FutureEnhancement {
	id: string;
	title: string;
	summary: string;
	Icon: EnhancementIcon;
	/** Compact in-card concept mock (CSS). */
	mock?: FutureEnhancementMockId;
	/** Optional concept art / mock shown under the summary. */
	imageSrc?: string;
	imageAlt?: string;
}

/** Pitch framing for the Future enhancements page. */
export const FUTURE_ENHANCEMENTS_PITCH =
	'Viewership is the target audience. Pets should feel alive in chat — react to kicks, subs, donations, and other paid engagement — while staying super customisable for every streamer.';

/** Fill this list when roadmap items are ready. */
export const FUTURE_ENHANCEMENTS: readonly FutureEnhancement[] = [
	{
		id: 'interactive-engagement',
		title: 'Interactive pets via kicks, subs & donations',
		summary:
			'Let the pet be poked, fed, and hyped by real Kick interactions — kicks, subs, gifts, tips, and raids — so paid engagement shows up as visible reactions on stream, not just a score tick.',
		Icon: Gift,
		mock: 'interactive'
	},
	{
		id: 'richer-states',
		title: 'Richer pet states',
		summary:
			'Expand beyond Idle / Active / Hyped / Feral into more expressive beats driven by chat energy and viewership spikes, so the companion has a clearer emotional arc during a session.',
		Icon: Sparkles,
		mock: 'states'
	},
	{
		id: 'pet-embellishment',
		title: 'Custom uploads & upgradeable premades',
		summary:
			'Embellish pets two ways: upload your own art, or start from premade looks that can be upgraded over time as the streamer’s community grows.',
		Icon: Upload,
		mock: 'upload'
	},
	{
		id: 'pets-vs-meters',
		title: 'Avatars (pets) vs meters',
		summary:
			'Support different companion types — full avatar pets and simpler meters/bars — all influenced by the same viewership signal, so streamers pick the format that fits their brand.',
		Icon: Gauge,
		mock: 'avatars-meters'
	},
	{
		id: 'browse-hype-outlines',
		title: 'Hype outlines on the stream browser',
		summary:
			'Neon outlines around Kick browse / “Streams for you” cards so viewers can see who’s hyped right now at a glance — discoverability for live energy before they click in.',
		Icon: ScanSearch,
		imageSrc: '/dashboard/future-hype-browse-outline.png',
		imageAlt: 'Kick browse with hype-colored outlines around live stream cards'
	},
	{
		id: 'streamer-battles',
		title: 'Streamer battles',
		summary:
			'Streamer pets fight each other while both chats pile on. Hype builds in parallel — the stream that hits the higher peak wins the battle round.',
		Icon: Swords,
		mock: 'battles'
	},
	{
		id: 'super-customisable',
		title: 'Super customisable for every creator',
		summary:
			'Thresholds, looks, triggers, and presentation stay in the streamer’s hands so Hype Studio bends to their vibe instead of forcing one default pet experience.',
		Icon: SlidersHorizontal,
		mock: 'custom'
	}
];
