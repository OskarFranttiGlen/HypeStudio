/** Planned product ideas shown on the Future enhancements dashboard tab. */

import type { Component } from 'svelte';
import { Gauge, Gift, ScanSearch, Shirt, Swords } from '@lucide/svelte';

type EnhancementIcon = Component<{
	size?: number;
	strokeWidth?: number;
	class?: string;
	'aria-hidden'?: boolean | 'true';
}>;

export type FutureEnhancementMockId = 'interactive' | 'avatars-meters' | 'battles';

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
	/** Optional looping concept video under the summary. */
	videoSrc?: string;
	videoLabel?: string;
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
		videoSrc: '/dashboard/future-streamer-battles-chara.mp4',
		videoLabel: 'Streamer pets battling — concept video'
	},
	{
		id: 'character-customization',
		title: 'Character customization',
		summary:
			'Let streamers dress their pet — hats, accessories, outfits, colors, and shaders — so every overlay companion matches the brand, not a one-size-fits-all blob.',
		Icon: Shirt,
		imageSrc: '/dashboard/future-character-customization.png',
		imageAlt: 'Pixel character customization UI with hats, outfits, and color swatches'
	}
];
