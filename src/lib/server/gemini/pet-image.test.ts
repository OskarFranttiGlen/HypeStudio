import { describe, expect, it, vi } from 'vitest';
import { extractInlineImage, generateImageFromPrompt, resolveImageModel } from './pet-image';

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

describe('resolveImageModel', () => {
	it('defaults and rejects text-only Flash models', () => {
		expect(resolveImageModel(null)).toBe('gemini-2.5-flash-image');
		expect(resolveImageModel('gemini-2.5-flash-lite')).toBe('gemini-2.5-flash-image');
		expect(resolveImageModel('gemini-2.5-flash')).toBe('gemini-2.5-flash-image');
		expect(resolveImageModel('gemini-2.5-flash-image')).toBe('gemini-2.5-flash-image');
	});
});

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

describe('generateImageFromPrompt', () => {
	it('returns validated bytes + data URL', async () => {
		const result = await generateImageFromPrompt('make a pet', {
			apiKey: 'key',
			fetchImpl: vi.fn().mockResolvedValue(imageResponse())
		});
		expect(result.ok).toBe(true);
		if (result.ok) {
			expect(result.dataUrl.startsWith('data:image/png;base64,')).toBe(true);
			expect(result.bytes.length).toBeGreaterThan(0);
		}
	});

	it('sends reference image for edits', async () => {
		const fetchImpl = vi.fn().mockResolvedValue(imageResponse());
		await generateImageFromPrompt('edit pose', {
			apiKey: 'key',
			fetchImpl,
			reference: { mime: 'image/png', bytes: Buffer.from(PNG_B64, 'base64') }
		});
		const body = JSON.parse(fetchImpl.mock.calls[0]?.[1]?.body as string) as {
			contents: Array<{ parts: Array<Record<string, unknown>> }>;
		};
		expect(body.contents[0]?.parts.length).toBe(2);
		expect(body.contents[0]?.parts[1]).toHaveProperty('inline_data');
	});

	it('retries then succeeds', async () => {
		const fetchImpl = vi
			.fn()
			.mockResolvedValueOnce(new Response('busy', { status: 503 }))
			.mockResolvedValueOnce(imageResponse());
		const result = await generateImageFromPrompt('pet', {
			apiKey: 'key',
			fetchImpl,
			maxAttempts: 3,
			sleepImpl: async () => undefined
		});
		expect(result.ok).toBe(true);
		expect(result.attempts).toBe(2);
	});

	it('fails without API key', async () => {
		const result = await generateImageFromPrompt('x', { apiKey: '', fetchImpl: vi.fn() });
		expect(result).toEqual({ ok: false, error: 'missing_api_key', attempts: 0 });
	});
});
