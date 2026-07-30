import type { HypeState } from '$lib/components/dashboard/studio-config';

export const STATE_POSE: Record<HypeState, string> = {
	idle: 'calm sleepy pose, eyes half-closed, gentle idle energy',
	active: 'friendly waving pose, alert and cheerful',
	hyped: 'excited jump pose, wearing tiny sunglasses, hearts nearby',
	feral: 'chaotic peak energy pose, small flame accents, wild eyes'
};

/** Micro-motion hints for looping pixel-art animation frames (1-indexed). */
export const ANIM_FRAME_HINT: Record<number, string> = {
	1: 'hold the pose (canonical keyframe)',
	2: 'same pose, body shifted 2px upward (anticipation bob)',
	3: 'same pose, body shifted 2px downward (settle)',
	4: 'same pose, slight squash on legs / bounce recovery'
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

function identityLine(petName: string, style: string): string {
	const name = sanitize(petName, MAX_NAME) || 'Hype pet';
	const design = sanitize(style, MAX_STYLE) || 'cute retro mascot creature';
	return `Character named "${name}", design: ${design}.`;
}

const CONSTRAINTS =
	'Constraints: square 1:1, centered full-body, transparent background, chunky 8-bit pixel art, ' +
	'limited 16-color palette, no text, no watermark, no UI, no photorealism, ~180px OBS overlay.';

/** Canonical base sprite — identity lock for later edits. */
export function buildBasePrompt(petName: string, style: string): string {
	return [
		'Create a single 8-bit pixel art stream overlay mascot (base reference).',
		identityLine(petName, style),
		'Neutral standing three-quarter view, clear silhouette, friendly face.',
		CONSTRAINTS
	].join(' ');
}

/** Edit base → state hero still. Keep identity locked. */
export function buildStateEditPrompt(petName: string, style: string, state: HypeState): string {
	return [
		'Edit this exact character into a new pose. Keep the same species, colors, proportions, and face.',
		identityLine(petName, style),
		`Target mood (${state}): ${STATE_POSE[state]}.`,
		'Do not redesign the character. Only change pose, expression, and small state props.',
		CONSTRAINTS
	].join(' ');
}

/** Edit hero still → animation frame N. */
export function buildAnimFramePrompt(
	petName: string,
	style: string,
	state: HypeState,
	frame: number,
	totalFrames: number
): string {
	const hint = ANIM_FRAME_HINT[frame] ?? `subtle motion frame ${frame} of ${totalFrames}`;
	return [
		`Edit this exact sprite into animation frame ${frame}/${totalFrames} for a seamless loop.`,
		identityLine(petName, style),
		`State: ${state}. Motion: ${hint}.`,
		'Keep character identity, palette, and camera identical. Tiny motion only — pixel-art friendly.',
		CONSTRAINTS
	].join(' ');
}

/** Single-shot text→image (no reference). Prefer the base→edit pipeline. */
export function buildPetPrompt(input: PetPromptInput): string {
	return [
		'Create a single 8-bit pixel art stream overlay mascot.',
		identityLine(input.petName, input.style),
		`Mood (${input.state}): ${STATE_POSE[input.state]}.`,
		CONSTRAINTS
	].join(' ');
}
