import type { HypeState } from '$lib/components/dashboard/studio-config';

export const STATE_POSE: Record<HypeState, string> = {
	idle: 'calm sleepy pose, eyes half-closed, gentle idle energy',
	active: 'friendly waving pose, alert and cheerful',
	hyped: 'excited jump pose, wearing tiny sunglasses, hearts nearby',
	feral: 'chaotic peak energy pose, small flame accents, wild eyes'
};

export interface PetPromptInput {
	petName: string;
	style: string;
	state: HypeState;
}

const MAX_STYLE = 180;
const MAX_NAME = 32;

function sanitize(value: string, max: number): string {
	return value
		.split('')
		.map((ch) => {
			const code = ch.charCodeAt(0);
			return code <= 0x1f || code === 0x7f ? ' ' : ch;
		})
		.join('')
		.replace(/\s+/g, ' ')
		.trim()
		.slice(0, max);
}

/** Deterministic prompt for reliable, on-brand OBS pet sprites. */
export function buildPetPrompt(input: PetPromptInput): string {
	const name = sanitize(input.petName, MAX_NAME) || 'Hype pet';
	const style = sanitize(input.style, MAX_STYLE) || 'cute retro mascot creature';
	const pose = STATE_POSE[input.state];

	return [
		`Create a single 8-bit pixel art stream overlay mascot named "${name}".`,
		`Character design: ${style}.`,
		`Mood for this sprite (${input.state}): ${pose}.`,
		'Constraints: square 1:1 composition, centered full-body character, transparent background,',
		'chunky pixel art, limited 16-color palette, no text, no watermark, no UI chrome,',
		'no photorealism, no 3D render, suitable for OBS browser source at ~180px.'
	].join(' ');
}
