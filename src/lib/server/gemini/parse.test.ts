import { describe, expect, it } from 'vitest';
import { parseGeminiSentimentJson } from './parse';

describe('parseGeminiSentimentJson', () => {
	it('parses valid JSON payload', () => {
		const result = parseGeminiSentimentJson(
			JSON.stringify({
				summary: 'Chat hyped after raid',
				sentiment: 'hyped',
				topics: ['raid', 'subs'],
				confidence: 0.8
			})
		);

		expect(result.ok).toBe(true);
		if (result.ok) {
			expect(result.summary).toBe('Chat hyped after raid');
			expect(result.topics).toEqual(['raid', 'subs']);
		}
	});

	it('strips markdown code fences', () => {
		const result = parseGeminiSentimentJson(
			'```json\n{"summary":"Spike","sentiment":"neutral","topics":["test"],"confidence":0.5}\n```'
		);

		expect(result.ok).toBe(true);
	});

	it('returns error for invalid JSON', () => {
		expect(parseGeminiSentimentJson('{')).toMatchObject({
			ok: false,
			error: 'invalid_json'
		});
	});

	it('returns error for invalid sentiment label', () => {
		expect(
			parseGeminiSentimentJson(
				JSON.stringify({
					summary: 'x',
					sentiment: 'wild',
					topics: ['a'],
					confidence: 0.5
				})
			)
		).toMatchObject({ ok: false, error: 'invalid_shape' });
	});
});
