import { describe, expect, it, vi } from 'vitest';
import { extractInlineImage, generatePetImage } from './pet-image';

const PNG_B64 =
	'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

function imageResponse(): Response {
	return new Response(
		JSON.stringify({
			candidates: [
				{
					content: {
						parts: [{ inlineData: { mimeType: 'image/png', data: PNG_B64 } }]
					}
				}
			]
		}),
		{ status: 200, headers: { 'Content-Type': 'application/json' } }
	);
}

describe('extractInlineImage', () => {
	it('reads camelCase and snake_case inline parts', () => {
		expect(
			extractInlineImage({
				candidates: [
					{ content: { parts: [{ inline_data: { mime_type: 'image/png', data: PNG_B64 } }] } }
				]
			})?.mime
		).toBe('image/png');
	});
});

describe('generatePetImage', () => {
	it('returns validated data URL on success', async () => {
		const result = await generatePetImage(
			{ petName: 'Blaze', style: 'fox', state: 'hyped' },
			{ apiKey: 'key', fetchImpl: vi.fn().mockResolvedValue(imageResponse()) }
		);
		expect(result.ok).toBe(true);
		if (result.ok) {
			expect(result.dataUrl.startsWith('data:image/png;base64,')).toBe(true);
			expect(result.attempts).toBe(1);
		}
	});

	it('retries retryable failures then succeeds', async () => {
		const fetchImpl = vi
			.fn()
			.mockResolvedValueOnce(new Response('busy', { status: 503 }))
			.mockResolvedValueOnce(imageResponse());
		const result = await generatePetImage(
			{ petName: 'Blaze', style: 'fox', state: 'idle' },
			{ apiKey: 'key', fetchImpl, maxAttempts: 3, sleepImpl: async () => undefined }
		);
		expect(result.ok).toBe(true);
		expect(result.attempts).toBe(2);
		expect(fetchImpl).toHaveBeenCalledTimes(2);
	});

	it('fails fast without API key', async () => {
		const result = await generatePetImage(
			{ petName: 'X', style: 'y', state: 'active' },
			{ apiKey: '', fetchImpl: vi.fn(), maxAttempts: 1 }
		);
		expect(result).toEqual({ ok: false, error: 'missing_api_key', attempts: 0 });
	});

	it('does not retry non-retryable 400', async () => {
		const fetchImpl = vi.fn().mockResolvedValue(new Response('bad', { status: 400 }));
		const result = await generatePetImage(
			{ petName: 'X', style: 'y', state: 'feral' },
			{ apiKey: 'key', fetchImpl, maxAttempts: 3, sleepImpl: async () => undefined }
		);
		expect(result.ok).toBe(false);
		expect(result.attempts).toBe(1);
		expect(fetchImpl).toHaveBeenCalledTimes(1);
	});
});
