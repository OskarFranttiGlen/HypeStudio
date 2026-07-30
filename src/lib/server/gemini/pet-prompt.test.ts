import { describe, expect, it } from 'vitest';
import {
	ANIM_FRAME_HINT,
	buildAnimFramePrompt,
	buildBasePrompt,
	buildPetPrompt,
	buildStateEditPrompt,
	STATE_POSE
} from './pet-prompt';

describe('pet prompts', () => {
	it('buildBasePrompt locks identity and OBS constraints', () => {
		const prompt = buildBasePrompt('Blaze', 'orange fox with headphones');
		expect(prompt).toContain('base reference');
		expect(prompt).toContain('Blaze');
		expect(prompt).toContain('orange fox');
		expect(prompt).toContain('transparent background');
	});

	it('buildStateEditPrompt keeps identity and state pose', () => {
		const prompt = buildStateEditPrompt('Blaze', 'orange fox', 'feral');
		expect(prompt).toContain('Edit this exact character');
		expect(prompt).toContain(STATE_POSE.feral);
		expect(prompt).toContain('Do not redesign the character');
	});

	it('buildAnimFramePrompt includes frame motion hint', () => {
		const prompt = buildAnimFramePrompt('Blaze', 'fox', 'hyped', 2, 4);
		expect(prompt).toContain('frame 2/4');
		expect(prompt).toContain(ANIM_FRAME_HINT[2]);
		expect(prompt).toContain('seamless loop');
	});

	it('buildPetPrompt still works for single-shot', () => {
		expect(buildPetPrompt({ petName: 'X', style: 'y', state: 'idle' })).toContain('8-bit');
	});
});
