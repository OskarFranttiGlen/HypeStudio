import { describe, expect, it } from 'vitest';
import { framesToAnimatedGif } from './pet-gif';

/** Minimal 1×1 PNG */
const PNG_1X1 = Buffer.from(
	'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
	'base64'
);

describe('framesToAnimatedGif', () => {
	it('encodes multiple PNG frames into a GIF', () => {
		const gif = framesToAnimatedGif([PNG_1X1, PNG_1X1, PNG_1X1]);
		expect(gif.subarray(0, 6).toString('ascii')).toBe('GIF89a');
		expect(gif.length).toBeGreaterThan(20);
	});

	it('rejects empty frame list', () => {
		expect(() => framesToAnimatedGif([])).toThrow('no_frames');
	});
});
