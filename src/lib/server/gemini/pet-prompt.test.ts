import { describe, expect, it } from 'vitest';
import { buildPetPrompt, STATE_POSE } from './pet-prompt';

describe('buildPetPrompt', () => {
	it('locks pixel-art OBS constraints and includes state pose', () => {
		const prompt = buildPetPrompt({
			petName: 'Blaze',
			style: 'orange fox with headphones',
			state: 'feral'
		});
		expect(prompt).toContain('8-bit');
		expect(prompt).toContain('pixel art');
		expect(prompt).toContain('transparent background');
		expect(prompt).toContain('Blaze');
		expect(prompt).toContain('orange fox with headphones');
		expect(prompt).toContain(STATE_POSE.feral);
		expect(prompt.toLowerCase()).not.toContain('photorealistic');
	});

	it('sanitizes style length and strips control chars', () => {
		const long = 'a'.repeat(500);
		const prompt = buildPetPrompt({
			petName: 'X\nY',
			style: `${long}\u0000evil`,
			state: 'idle'
		});
		expect(prompt).not.toContain('\u0000');
		expect(prompt).not.toContain('\n');
		expect(prompt.length).toBeLessThan(900);
	});
});
