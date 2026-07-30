import { describe, expect, it, vi } from 'vitest';
import type { PetImageResult } from './pet-image';
import { generatePetPack } from './pet-pipeline';

const PNG_B64 =
	'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const PNG = Buffer.from(PNG_B64, 'base64');

function okImage(): PetImageResult {
	return {
		ok: true,
		dataUrl: `data:image/png;base64,${PNG_B64}`,
		mime: 'image/png',
		bytes: PNG,
		attempts: 1
	};
}

describe('generatePetPack', () => {
	it('generates base then edits each state into an animated GIF', async () => {
		const imageFn = vi.fn().mockResolvedValue(okImage());
		const result = await generatePetPack(
			{ petName: 'Blaze', style: 'fox', states: ['idle', 'feral'] },
			{ imageFn, apiKey: 'k' }
		);

		expect(result.ok).toBe(true);
		if (!result.ok) return;
		expect(result.pets.idle?.mime).toBe('image/gif');
		expect(result.pets.feral?.mime).toBe('image/gif');
		expect(result.pets.idle?.dataUrl.startsWith('data:image/gif;base64,')).toBe(true);
		// 1 base + per state (1 hero + 3 anim frames) = 1 + 2*4 = 9
		expect(imageFn).toHaveBeenCalledTimes(9);
		expect(imageFn.mock.calls[0]?.[0]).toContain('base reference');
		expect(imageFn.mock.calls[1]?.[1]?.reference?.bytes).toEqual(PNG);
	});

	it('fails when base generation fails', async () => {
		const imageFn = vi.fn().mockResolvedValue({ ok: false, error: 'timeout', attempts: 1 });
		const result = await generatePetPack(
			{ petName: 'X', style: 'y', states: ['idle'] },
			{ imageFn }
		);
		expect(result.ok).toBe(false);
		if (!result.ok) expect(result.error).toContain('base_failed');
	});
});
