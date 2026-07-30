const MAX_BYTES = 2_000_000;

const ALLOWED = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);

export type ImageValidation =
	{ ok: true; mime: string; bytes: Buffer } | { ok: false; error: string };

function sniffMime(bytes: Buffer): string | null {
	if (
		bytes.length >= 8 &&
		bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
	) {
		return 'image/png';
	}
	if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
		return 'image/jpeg';
	}
	if (
		bytes.length >= 12 &&
		bytes.subarray(0, 4).toString('ascii') === 'RIFF' &&
		bytes.subarray(8, 12).toString('ascii') === 'WEBP'
	) {
		return 'image/webp';
	}
	if (
		bytes.length >= 6 &&
		(bytes.subarray(0, 6).toString('ascii') === 'GIF87a' ||
			bytes.subarray(0, 6).toString('ascii') === 'GIF89a')
	) {
		return 'image/gif';
	}
	return null;
}

export function validateImageBytes(bytes: Buffer, declaredMime?: string | null): ImageValidation {
	if (!bytes.length) return { ok: false, error: 'empty_image' };
	if (bytes.length > MAX_BYTES) return { ok: false, error: 'image_too_large' };

	const sniffed = sniffMime(bytes);
	if (!sniffed) return { ok: false, error: 'invalid_image_bytes' };

	const mime = sniffed;
	if (declaredMime && declaredMime !== mime && !ALLOWED.has(declaredMime)) {
		return { ok: false, error: 'unsupported_mime' };
	}
	if (!ALLOWED.has(mime)) return { ok: false, error: 'unsupported_mime' };

	return { ok: true, mime, bytes };
}

export function imageToDataUrl(bytes: Buffer, mime: string): string {
	return `data:${mime};base64,${bytes.toString('base64')}`;
}
