import { env } from '$env/dynamic/private';
import { imageToDataUrl, validateImageBytes } from './image-validate';

const DEFAULT_IMAGE_MODEL = 'gemini-2.5-flash-image';
const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const MAX_ATTEMPTS = 3;
const REQUEST_TIMEOUT_MS = 45_000;

/** Text-only models cannot emit images — never use GEMINI_MODEL (Flash Lite) here. */
const TEXT_ONLY_MODELS = new Set([
	'gemini-2.5-flash-lite',
	'gemini-2.5-flash',
	'gemini-2.0-flash',
	'gemini-2.0-flash-lite',
	'gemini-1.5-flash',
	'gemini-1.5-pro'
]);

export function resolveImageModel(configured?: string | null): string {
	const raw = (configured ?? '').trim();
	if (!raw) return DEFAULT_IMAGE_MODEL;
	if (TEXT_ONLY_MODELS.has(raw) || (!raw.includes('image') && !raw.includes('imagen'))) {
		return DEFAULT_IMAGE_MODEL;
	}
	return raw;
}

export type PetImageResult =
	| { ok: true; dataUrl: string; mime: string; bytes: Buffer; attempts: number }
	| { ok: false; error: string; attempts: number };

export interface ReferenceImage {
	mime: string;
	bytes: Buffer;
}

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

export interface GenerateImageOptions {
	fetchImpl?: typeof fetch;
	maxAttempts?: number;
	apiKey?: string;
	model?: string;
	sleepImpl?: (ms: number) => Promise<void>;
	reference?: ReferenceImage;
}

function sleep(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

function backoffMs(attempt: number): number {
	return Math.min(8_000, 500 * 2 ** attempt);
}

function readInlineMime(inline: GeminiInlineData | undefined): string {
	if (!inline) return 'image/png';
	if (typeof inline.mimeType === 'string') return inline.mimeType;
	if (typeof inline.mime_type === 'string') return inline.mime_type;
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
	fetchImpl: typeof fetch,
	reference?: ReferenceImage
): Promise<PetImageResult> {
	const url = `${GEMINI_BASE}/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

	const parts: Array<Record<string, unknown>> = [{ text: prompt }];
	if (reference) {
		parts.push({
			inline_data: {
				mime_type: reference.mime,
				data: reference.bytes.toString('base64')
			}
		});
	}

	try {
		const response = await fetchImpl(url, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			signal: controller.signal,
			body: JSON.stringify({
				contents: [{ role: 'user', parts }],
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
			bytes: validated.bytes,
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

/** Text→image or image+text edit with retries. */
export async function generateImageFromPrompt(
	prompt: string,
	options?: GenerateImageOptions
): Promise<PetImageResult> {
	const apiKey = options?.apiKey ?? env.GEMINI_API_KEY;
	if (!apiKey) return { ok: false, error: 'missing_api_key', attempts: 0 };

	const model = resolveImageModel(options?.model ?? env.GEMINI_IMAGE_MODEL);
	const fetchImpl = options?.fetchImpl ?? fetch;
	const sleepImpl = options?.sleepImpl ?? sleep;
	const maxAttempts = options?.maxAttempts ?? MAX_ATTEMPTS;

	let last: PetImageResult = { ok: false, error: 'unknown', attempts: 0 };
	for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
		const result = await callImageModel(apiKey, model, prompt, fetchImpl, options?.reference);
		last = { ...result, attempts: attempt + 1 };
		if (result.ok) return last;
		if (!isRetryable(result.error) || attempt === maxAttempts - 1) return last;
		await sleepImpl(backoffMs(attempt));
	}
	return last;
}
