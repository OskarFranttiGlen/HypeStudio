import type { SentimentError, SentimentLabel, SentimentResult } from './types';

const SENTIMENT_LABELS: SentimentLabel[] = ['positive', 'negative', 'neutral', 'hyped', 'angry'];

function readRecord(value: unknown): Record<string, unknown> | null {
	return value && typeof value === 'object' && !Array.isArray(value)
		? (value as Record<string, unknown>)
		: null;
}

function readString(value: unknown): string | null {
	return typeof value === 'string' && value.length > 0 ? value : null;
}

function readNumber(value: unknown): number | null {
	return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function readTopics(value: unknown): string[] | null {
	if (!Array.isArray(value) || value.length === 0) return null;
	const topics = value.filter(
		(item): item is string => typeof item === 'string' && item.length > 0
	);
	return topics.length > 0 ? topics.slice(0, 5) : null;
}

function readSentimentLabel(value: unknown): SentimentLabel | null {
	return typeof value === 'string' && SENTIMENT_LABELS.includes(value as SentimentLabel)
		? (value as SentimentLabel)
		: null;
}

function stripCodeFence(text: string): string {
	return text
		.trim()
		.replace(/^```(?:json)?\s*/i, '')
		.replace(/\s*```$/, '')
		.trim();
}

export function parseGeminiSentimentJson(rawResponse: string): SentimentResult | SentimentError {
	let parsed: unknown;
	try {
		parsed = JSON.parse(stripCodeFence(rawResponse));
	} catch {
		return { ok: false, error: 'invalid_json', raw_response: rawResponse };
	}

	const record = readRecord(parsed);
	const summary = readString(record?.summary);
	const suggestedAction = readString(record?.suggested_action);
	const sentiment = readSentimentLabel(record?.sentiment);
	const topics = readTopics(record?.topics);
	const confidence = readNumber(record?.confidence);

	if (!summary || !sentiment || !topics || confidence === null) {
		return { ok: false, error: 'invalid_shape', raw_response: rawResponse };
	}

	if (confidence < 0 || confidence > 1) {
		return { ok: false, error: 'invalid_confidence', raw_response: rawResponse };
	}

	return {
		ok: true,
		summary: summary.slice(0, 240),
		suggested_action: suggestedAction ? suggestedAction.slice(0, 120) : null,
		sentiment,
		topics,
		confidence,
		raw_response: rawResponse
	};
}
