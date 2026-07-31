import { env } from '$env/dynamic/private';
import { parseGeminiSentimentJson } from './parse';
import type { SentimentAnalysis, SentimentInput } from './types';

const DEFAULT_MODEL = 'gemini-2.5-flash-lite';
const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

const SYSTEM_PROMPT = `You are a hype analyst for a live KICK stream. Given recent chat messages and
current hype context, produce a concise summary of WHY the chat is reacting and one coaching action
for the streamer.

Output strictly as JSON:
{
  "summary": "<= 240 chars, present tense, no quotes, e.g. 'Chat erupting after a 1v5 clutch in Round 5'",
  "suggested_action": "<= 120 chars, imperative coaching for the streamer right now, e.g. 'Thank chat for the clutch play.'",
  "sentiment": "positive" | "negative" | "neutral" | "hyped" | "angry",
  "topics": ["<= 5 short tags"],
  "confidence": 0.0-1.0
}

Rules for suggested_action: actionable, streamer-facing, grounded in chat and hype level; no quotes.
High hype examples: thank the community, call out the moment for a clip. Milder spikes: engage chat
on what they are reacting to.

Do not include any text outside the JSON object.`;

interface GeminiUsageMetadata {
	promptTokenCount?: number;
	candidatesTokenCount?: number;
}

interface GeminiGenerateResponse {
	candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
	usageMetadata?: GeminiUsageMetadata;
}

function buildUserPrompt(input: SentimentInput): string {
	const lines = input.messages.map(
		(message) => `[${message.created_at}] ${message.role}:${message.author}: ${message.content}`
	);
	return [
		`Session: ${input.session_id}`,
		`Stream started: ${input.stream_started_at}`,
		`Current hype score: ${input.current_hype_score}`,
		`Current state: ${input.current_state}`,
		'Recent chat:',
		...lines
	].join('\n');
}

function readGeminiText(payload: GeminiGenerateResponse): string | null {
	const text = payload.candidates?.[0]?.content?.parts?.[0]?.text;
	return typeof text === 'string' && text.length > 0 ? text : null;
}

async function callGemini(
	apiKey: string,
	model: string,
	input: SentimentInput,
	fetchImpl: typeof fetch
): Promise<SentimentAnalysis> {
	const url = `${GEMINI_BASE}/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
	const response = await fetchImpl(url, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({
			systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
			contents: [{ role: 'user', parts: [{ text: buildUserPrompt(input) }] }],
			generationConfig: { responseMimeType: 'application/json' }
		})
	});

	if (!response.ok) {
		const body = await response.text();
		return {
			ok: false,
			error: `gemini_http_${response.status}:${body.slice(0, 200)}`
		};
	}

	const payload = (await response.json()) as GeminiGenerateResponse;
	const text = readGeminiText(payload);
	if (!text) {
		return { ok: false, error: 'empty_gemini_response' };
	}

	const parsed = parseGeminiSentimentJson(text);
	if (!parsed.ok) return parsed;

	const inputTokens = payload.usageMetadata?.promptTokenCount;
	const outputTokens = payload.usageMetadata?.candidatesTokenCount;

	return {
		...parsed,
		...(inputTokens !== undefined ? { input_tokens: inputTokens } : {}),
		...(outputTokens !== undefined ? { output_tokens: outputTokens } : {})
	};
}

function sleep(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function analyzeSentiment(
	input: SentimentInput,
	options?: { fetchImpl?: typeof fetch; retryDelayMs?: number }
): Promise<SentimentAnalysis> {
	const apiKey = env.GEMINI_API_KEY;
	if (!apiKey) {
		return { ok: false, error: 'missing_api_key' };
	}

	const model = env.GEMINI_MODEL && env.GEMINI_MODEL.length > 0 ? env.GEMINI_MODEL : DEFAULT_MODEL;
	const fetchImpl = options?.fetchImpl ?? fetch;
	const retryDelayMs = options?.retryDelayMs ?? 2000;

	let result = await callGemini(apiKey, model, input, fetchImpl);
	if (!result.ok && result.error.startsWith('gemini_http_5')) {
		await sleep(retryDelayMs);
		result = await callGemini(apiKey, model, input, fetchImpl);
	}

	return result;
}
