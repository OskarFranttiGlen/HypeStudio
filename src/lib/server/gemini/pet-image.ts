import { env } from '$env/dynamic/private';
import type { HypeState } from '$lib/components/dashboard/studio-config';
import { imageToDataUrl, validateImageBytes } from './image-validate';
import { buildPetPrompt } from './pet-prompt';

const DEFAULT_IMAGE_MODEL = 'gemini-2.5-flash-image';
const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const MAX_ATTEMPTS = 3;
const REQUEST_TIMEOUT_MS = 45_000;

export type PetImageResult =
	| { ok: true; dataUrl: string; mime: string; attempts: number }
	| { ok: false; error: string; attempts: number };

interface GeminiInlineData {
	mimeType?: string;
	mime_type?: string;
	data?: string;
}

interface GeminiInlinePart {
	inlineData?: GeminiInlineData;
	inline_data?: GeminiInlineData;
}

interface GeminiImageResponse {
	candidates?: Array<{ content?: { parts?: GeminiInlinePart[] } }>;
}

function sleep(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

function backoffMs(attempt: number): number {
	return Math.min(8_000, 500 * 2 ** attempt);
}

function readInlineMime(
	inline: { mimeType?: string; data?: string } | { mime_type?: string; data?: string } | undefined
): string {
	if (!inline) return 'image/png';
	if ('mimeType' in inline && typeof inline.mimeType === 'string') return inline.mimeType;
	if ('mime_type' in inline && typeof inline.mime_type === 'string') return inline.mime_type;
	return 'image/png';
}

export function extractInlineImage(
	payload: GeminiImageResponse
): { mime: string; bytes: Buffer } | null {
	const parts = payload.candidates?.[0]?.content?.parts ?? [];
	for (const part of parts) {
		const inline = part.inlineData ?? part.inline_data;
		const data = inline?.data;
		const mime = readInlineMime(inline);
		if (typeof data === 'string' && data.length > 0) {
			return { mime, bytes: Buffer.from(data, 'base64') };
		}
	}
	return null;
}

async function callImageModel(
	apiKey: string,
	model: string,
	prompt: string,
	fetchImpl: typeof fetch
): Promise<PetImageResult> {
	const url = `${GEMINI_BASE}/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

	try {
		const response = await fetchImpl(url, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			signal: controller.signal,
			body: JSON.stringify({
				contents: [{ role: 'user', parts: [{ text: prompt }] }],
				generationConfig: {
					responseModalities: ['TEXT', 'IMAGE'],
					imageConfig: { aspectRatio: '1:1' }
				}
			})
		});

		if (!response.ok) {
			const body = await response.text();
			return {
				ok: false,
				error: `gemini_http_${response.status}:${body.slice(0, 160)}`,
				attempts: 1
			};
		}

		const payload = (await response.json()) as GeminiImageResponse;
		const inline = extractInlineImage(payload);
		if (!inline) return { ok: false, error: 'no_image_in_response', attempts: 1 };

		const validated = validateImageBytes(inline.bytes, inline.mime);
		if (!validated.ok) return { ok: false, error: validated.error, attempts: 1 };

		return {
			ok: true,
			dataUrl: imageToDataUrl(validated.bytes, validated.mime),
			mime: validated.mime,
			attempts: 1
		};
	} catch (err) {
		const message = err instanceof Error && err.name === 'AbortError' ? 'timeout' : 'network_error';
		return { ok: false, error: message, attempts: 1 };
	} finally {
		clearTimeout(timer);
	}
}

function isRetryable(error: string): boolean {
	return (
		error === 'timeout' ||
		error === 'network_error' ||
		error === 'no_image_in_response' ||
		error.startsWith('gemini_http_429') ||
		error.startsWith('gemini_http_5')
	);
}

export async function generatePetImage(
	input: { petName: string; style: string; state: HypeState },
	options?: {
		fetchImpl?: typeof fetch;
		maxAttempts?: number;
		apiKey?: string;
		model?: string;
		sleepImpl?: (ms: number) => Promise<void>;
	}
): Promise<PetImageResult> {
	const apiKey = options?.apiKey ?? env.GEMINI_API_KEY;
	if (!apiKey) return { ok: false, error: 'missing_api_key', attempts: 0 };

	const model =
		options?.model ??
		(env.GEMINI_IMAGE_MODEL && env.GEMINI_IMAGE_MODEL.length > 0
			? env.GEMINI_IMAGE_MODEL
			: DEFAULT_IMAGE_MODEL);
	const fetchImpl = options?.fetchImpl ?? fetch;
	const sleepImpl = options?.sleepImpl ?? sleep;
	const maxAttempts = options?.maxAttempts ?? MAX_ATTEMPTS;
	const prompt = buildPetPrompt(input);

	let last: PetImageResult = { ok: false, error: 'unknown', attempts: 0 };
	for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
		const result = await callImageModel(apiKey, model, prompt, fetchImpl);
		last = { ...result, attempts: attempt + 1 };
		if (result.ok) return last;
		if (!isRetryable(result.error) || attempt === maxAttempts - 1) return last;
		await sleepImpl(backoffMs(attempt));
	}
	return last;
}
