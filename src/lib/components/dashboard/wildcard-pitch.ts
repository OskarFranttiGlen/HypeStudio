/** Pitch copy for the Wildcard dashboard tab — sized for a ~60s present. */

export interface WildcardPitchPillar {
	id: string;
	title: string;
	summary: string;
}

export interface WildcardPitchVisual {
	id: string;
	title: string;
	caption: string;
	imageSrc: string;
	imageAlt: string;
}

export const WILDCARD_PITCH_LEAD =
	'Chat goes feral → room lights and opted-in viewer setups go with it. Same hype signal as the pet.';

export const WILDCARD_PITCH_PILLARS: readonly WildcardPitchPillar[] = [
	{
		id: 'streamer-room',
		title: 'Streamer room reacts',
		summary: 'Idle → Active → Hyped → Feral drives desk and backdrop lights.'
	},
	{
		id: 'viewer-opt-in',
		title: 'Viewers opt in',
		summary: 'Audience links their own gear. Consent only — never forced.'
	},
	{
		id: 'same-signal',
		title: 'Same hype signal',
		summary: 'One engine for pet, overlay, and lights. No second scoreboard.'
	}
];

/** Lifestyle / hardware stills for the one-minute pitch. */
export const WILDCARD_PITCH_VISUALS: readonly WildcardPitchVisual[] = [
	{
		id: 'smart-lights',
		title: 'Color-reactive lights',
		caption: 'Wi‑Fi bulbs & strips that can flash with hype tiers.',
		imageSrc: '/dashboard/wildcard/smart-lights.png',
		imageAlt: 'Color smart bulbs and phone lighting app over a lit modern home'
	},
	{
		id: 'google-home',
		title: 'Google Home',
		caption: 'Voice hubs in the room — part of the same reaction layer.',
		imageSrc: '/dashboard/wildcard/google-home.png',
		imageAlt: 'Google Home Mini smart speaker with assistant status lights on'
	},
	{
		id: 'alexa',
		title: 'Alexa',
		caption: 'Same idea on Amazon devices streamers already own.',
		imageSrc: '/dashboard/wildcard/alexa.png',
		imageAlt: 'White spherical smart speaker with glowing blue ring'
	}
];

export const WILDCARD_COLLAB_VIDEO_SRC = '/dashboard/wildcard-slack-collab.mov';

/** @deprecated Use WILDCARD_COLLAB_VIDEO_SRC */
export const WILDCARD_CONCEPT_VIDEO_SRC = WILDCARD_COLLAB_VIDEO_SRC;
