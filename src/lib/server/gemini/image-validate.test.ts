import { describe, expect, it } from 'vitest';
import { imageToDataUrl, validateImageBytes } from './image-validate';

/** Minimal 1×1 PNG */
const PNG_1X1 = Buffer.from(
	'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
	'base64'
);

describe('validateImageBytes', () => {
	it('accepts small PNG', () => {
		const result = validateImageBytes(PNG_1X1, 'image/png');
		expect(result).toEqual({ ok: true, mime: 'image/png', bytes: PNG_1X1 });
	});

	it('rejects empty, oversized, and bad magic', () => {
		expect(validateImageBytes(Buffer.alloc(0), 'image/png').ok).toBe(false);
		expect(validateImageBytes(Buffer.alloc(2_000_001), 'image/png').ok).toBe(false);
		expect(validateImageBytes(Buffer.from('not-an-image'), 'image/png').ok).toBe(false);
	});

	it('sniffs mime from magic when declared mime is wrong', () => {
		const result = validateImageBytes(PNG_1X1, 'image/jpeg');
		expect(result.ok).toBe(true);
		if (result.ok) expect(result.mime).toBe('image/png');
	});

	it('builds data URL', () => {
		expect(imageToDataUrl(PNG_1X1, 'image/png')).toMatch(/^data:image\/png;base64,/);
	});
});
