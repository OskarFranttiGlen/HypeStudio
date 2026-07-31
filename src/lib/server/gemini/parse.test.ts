import { describe, expect, it } from 'vitest';
import { parseGeminiSentimentJson } from './parse';

const validPayload = {
	summary: 'Chat hyped after raid',
	suggested_action: 'Thank chat for the raid energy.',
	sentiment: 'hyped',
	topics: ['raid', 'subs'],
	confidence: 0.8
};

describe('parseGeminiSentimentJson', () => {
	it('parses valid JSON payload', () => {
		const result = parseGeminiSentimentJson(JSON.stringify(validPayload));

		expect(result.ok).toBe(true);
		if (result.ok) {
			expect(result.summary).toBe('Chat hyped after raid');
			expect(result.suggested_action).toBe('Thank chat for the raid energy.');
			expect(result.topics).toEqual(['raid', 'subs']);
		}
	});

	it('strips markdown code fences', () => {
		const result = parseGeminiSentimentJson(
			'```json\n{"summary":"Spike","suggested_action":"Ask chat what they want next.","sentiment":"neutral","topics":["test"],"confidence":0.5}\n```'
		);

		expect(result.ok).toBe(true);
		if (result.ok) {
			expect(result.suggested_action).toBe('Ask chat what they want next.');
		}
	});

	it('truncates suggested_action to 120 chars', () => {
		const longAction = 'a'.repeat(150);
		const result = parseGeminiSentimentJson(
			JSON.stringify({ ...validPayload, suggested_action: longAction })
		);

		expect(result.ok).toBe(true);
		if (result.ok) {
			expect(result.suggested_action).toHaveLength(120);
		}
	});

	it('returns error for invalid JSON', () => {
		expect(parseGeminiSentimentJson('{')).toMatchObject({
			ok: false,
			error: 'invalid_json'
		});
	});

	it('parses with null suggested_action when the field is missing', () => {
		const result = parseGeminiSentimentJson(
			JSON.stringify({
				summary: 'x',
				sentiment: 'neutral',
				topics: ['a'],
				confidence: 0.5
			})
		);

		expect(result.ok).toBe(true);
		if (result.ok) {
			expect(result.suggested_action).toBeNull();
		}
	});

	it('returns error for invalid sentiment label', () => {
		expect(
			parseGeminiSentimentJson(
				JSON.stringify({
					summary: 'x',
					suggested_action: 'Do something.',
					sentiment: 'wild',
					topics: ['a'],
					confidence: 0.5
				})
			)
		).toMatchObject({ ok: false, error: 'invalid_shape' });
	});
});
