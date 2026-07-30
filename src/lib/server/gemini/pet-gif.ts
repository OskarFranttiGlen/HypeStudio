import { createRequire } from 'node:module';
import { PNG } from 'pngjs';

/** gifenc is CJS — named ESM imports break under Vite. */
const require = createRequire(import.meta.url);
const { GIFEncoder, quantize, applyPalette } = require('gifenc') as {
	GIFEncoder: (opts?: { auto?: boolean }) => {
		writeFrame: (
			index: Uint8Array | Uint8ClampedArray,
			width: number,
			height: number,
			opts?: {
				palette?: number[][];
				delay?: number;
				repeat?: number;
			}
		) => void;
		finish: () => void;
		bytes: () => Uint8Array;
	};
	quantize: (rgba: Uint8ClampedArray, maxColors: number) => number[][];
	applyPalette: (rgba: Uint8ClampedArray, palette: number[][]) => Uint8Array;
};

export interface GifEncodeOptions {
	/** Centiseconds per frame (GIF delay unit). Default 12 ≈ 120ms. */
	delayCs?: number;
	/** 0 = loop forever */
	repeat?: number;
}

/**
 * Stitch PNG (or PNG-encoded) frame buffers into a looping GIF.
 * Non-PNG inputs must already be decodable by pngjs.
 */
export function framesToAnimatedGif(frames: Buffer[], options?: GifEncodeOptions): Buffer {
	if (frames.length === 0) throw new Error('no_frames');

	const delay = options?.delayCs ?? 12;
	const repeat = options?.repeat ?? 0;
	const encoder = GIFEncoder();

	let palette: number[][] | null = null;
	let width = 0;
	let height = 0;

	for (const frame of frames) {
		const png = PNG.sync.read(frame);
		if (!width) {
			width = png.width;
			height = png.height;
		}
		if (png.width !== width || png.height !== height) {
			throw new Error('frame_size_mismatch');
		}
		const rgba = new Uint8ClampedArray(png.data.buffer, png.data.byteOffset, png.data.byteLength);
		if (!palette) palette = quantize(rgba, 256);
		const index = applyPalette(rgba, palette);
		encoder.writeFrame(index, width, height, { palette, delay, repeat });
	}

	encoder.finish();
	return Buffer.from(encoder.bytes());
}
