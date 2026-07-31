import { afterEach, describe, expect, it, vi } from 'vitest';
import type { SentimentInput } from './types';

const input: SentimentInput = {
	session_id: 'session-1',
	messages: [
		{
			content: 'POG',
			author: 'fan1',
			role: 'viewer',
			created_at: '2026-07-31T00:00:00Z'
		}
	],
	stream_started_at: '2026-07-31T00:00:00Z',
	current_hype_score: 150,
	current_state: 'hyped'
};

function geminiResponse(text: string, tokens = { input: 100, output: 40 }): Response {
	return new Response(
		JSON.stringify({
			candidates: [{ content: { parts: [{ text }] } }],
			usageMetadata: {
				promptTokenCount: tokens.input,
				candidatesTokenCount: tokens.output
			}
		}),
		{ status: 200, headers: { 'Content-Type': 'application/json' } }
	);
}

describe('analyzeSentiment', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
		vi.resetModules();
	});

	it('returns parsed sentiment on valid Gemini JSON', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn().mockResolvedValue(
				geminiResponse(
					JSON.stringify({
						summary: 'Chat erupting after clutch play',
						suggested_action: 'Thank chat for the clutch play.',
						sentiment: 'hyped',
						topics: ['clutch', 'valorant'],
						confidence: 0.91
					})
				)
			)
		);

		vi.doMock('$env/dynamic/private', () => ({
			env: { GEMINI_API_KEY: 'test-key', GEMINI_MODEL: 'gemini-2.5-flash-lite' }
		}));

		const { analyzeSentiment } = await import('./client');
		const result = await analyzeSentiment(input);

		expect(result.ok).toBe(true);
		if (result.ok) {
			expect(result.summary).toBe('Chat erupting after clutch play');
			expect(result.suggested_action).toBe('Thank chat for the clutch play.');
			expect(result.sentiment).toBe('hyped');
			expect(result.topics).toEqual(['clutch', 'valorant']);
			expect(result.confidence).toBe(0.91);
			expect(result.input_tokens).toBe(100);
			expect(result.output_tokens).toBe(40);
		}
	});

	it('returns error shape on invalid JSON without throwing', async () => {
		vi.stubGlobal('fetch', vi.fn().mockResolvedValue(geminiResponse('not-json')));

		vi.doMock('$env/dynamic/private', () => ({
			env: { GEMINI_API_KEY: 'test-key' }
		}));

		const { analyzeSentiment } = await import('./client');
		const result = await analyzeSentiment(input);

		expect(result).toEqual({
			ok: false,
			error: 'invalid_json',
			raw_response: 'not-json'
		});
	});

	it('returns error when API key is missing', async () => {
		vi.doMock('$env/dynamic/private', () => ({ env: {} }));

		const { analyzeSentiment } = await import('./client');
		const result = await analyzeSentiment(input);

		expect(result).toEqual({ ok: false, error: 'missing_api_key' });
	});

	it('returns error on HTTP failure', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn().mockResolvedValue(new Response('rate limited', { status: 429 }))
		);

		vi.doMock('$env/dynamic/private', () => ({
			env: { GEMINI_API_KEY: 'test-key' }
		}));

		const { analyzeSentiment } = await import('./client');
		const result = await analyzeSentiment(input);

		expect(result.ok).toBe(false);
		if (!result.ok) {
			expect(result.error).toContain('gemini_http_429');
		}
	});
});
