import { describe, expect, it } from 'vitest';
import { crossfadeMix, PET_CROSSFADE_MS } from './overlay-pet-transition';

describe('crossfadeMix', () => {
	it('ramps from 0 to 1 over the fade duration', () => {
		expect(crossfadeMix(0)).toBe(0);
		expect(crossfadeMix(PET_CROSSFADE_MS / 2)).toBe(0.5);
		expect(crossfadeMix(PET_CROSSFADE_MS)).toBe(1);
		expect(crossfadeMix(PET_CROSSFADE_MS * 2)).toBe(1);
	});
});
