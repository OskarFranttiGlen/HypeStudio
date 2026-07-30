import { HYPE_STATES, type HypeState } from '$lib/components/dashboard/studio-config';
import { imageToDataUrl } from './image-validate';
import { framesToAnimatedGif } from './pet-gif';
import {
	generateImageFromPrompt,
	type GenerateImageOptions,
	type PetImageResult,
	type ReferenceImage
} from './pet-image';
import { buildAnimFramePrompt, buildBasePrompt, buildStateEditPrompt } from './pet-prompt';

export const ANIM_FRAME_COUNT = 4;

export interface PetPackInput {
	petName: string;
	style: string;
	states: HypeState[];
}

export type PetPackResult =
	| {
			ok: true;
			pets: Partial<Record<HypeState, { dataUrl: string; mime: string }>>;
			errors: Partial<Record<HypeState, string>>;
			partial: boolean;
	  }
	| { ok: false; error: string; errors: Partial<Record<HypeState, string>> };

type ImageFn = (prompt: string, options?: GenerateImageOptions) => Promise<PetImageResult>;

function asRef(result: Extract<PetImageResult, { ok: true }>): ReferenceImage {
	return { mime: result.mime, bytes: result.bytes };
}

async function generateStateLoop(
	petName: string,
	style: string,
	state: HypeState,
	base: ReferenceImage,
	imageFn: ImageFn,
	options?: GenerateImageOptions
): Promise<{ ok: true; dataUrl: string; mime: string } | { ok: false; error: string }> {
	const hero = await imageFn(buildStateEditPrompt(petName, style, state), {
		...options,
		reference: base
	});
	if (!hero.ok) return { ok: false, error: hero.error };

	const frames: Buffer[] = [hero.bytes];
	for (let frame = 2; frame <= ANIM_FRAME_COUNT; frame += 1) {
		const next = await imageFn(
			buildAnimFramePrompt(petName, style, state, frame, ANIM_FRAME_COUNT),
			{
				...options,
				reference: asRef(hero)
			}
		);
		if (!next.ok) {
			// Fall back: duplicate hero so we still get a short loop
			frames.push(hero.bytes);
			continue;
		}
		frames.push(next.bytes);
	}

	try {
		const gif = framesToAnimatedGif(frames, { delayCs: 12, repeat: 0 });
		return { ok: true, dataUrl: imageToDataUrl(gif, 'image/gif'), mime: 'image/gif' };
	} catch {
		// Gemini occasionally returns WebP — fall back to static hero still.
		return { ok: true, dataUrl: hero.dataUrl, mime: hero.mime };
	}
}

/**
 * Base character → edit into each state → 4-frame anim loop → animated GIF per state.
 */
export async function generatePetPack(
	input: PetPackInput,
	options?: GenerateImageOptions & { imageFn?: ImageFn }
): Promise<PetPackResult> {
	const imageFn = options?.imageFn ?? generateImageFromPrompt;
	const { petName, style, states } = input;
	const errors: Partial<Record<HypeState, string>> = {};
	const pets: Partial<Record<HypeState, { dataUrl: string; mime: string }>> = {};

	const base = await imageFn(buildBasePrompt(petName, style), options);
	if (!base.ok) {
		return { ok: false, error: `base_failed:${base.error}`, errors };
	}

	const targetStates = states.length > 0 ? states : [...HYPE_STATES];
	for (const state of targetStates) {
		const result = await generateStateLoop(petName, style, state, asRef(base), imageFn, options);
		if (result.ok) {
			pets[state] = { dataUrl: result.dataUrl, mime: result.mime };
		} else {
			errors[state] = result.error;
		}
	}

	const generated = Object.keys(pets).length;
	if (generated === 0) {
		return { ok: false, error: 'generation_failed', errors };
	}

	return {
		ok: true,
		pets,
		errors,
		partial: generated < targetStates.length
	};
}
