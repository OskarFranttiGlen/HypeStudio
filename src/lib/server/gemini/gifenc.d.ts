declare module 'gifenc' {
	interface GifEncoderInstance {
		writeFrame: (
			index: Uint8Array | Uint8ClampedArray,
			width: number,
			height: number,
			opts?: {
				palette?: number[][];
				delay?: number;
				repeat?: number;
				transparent?: boolean;
				dispose?: number;
			}
		) => void;
		finish: () => void;
		bytes: () => Uint8Array;
		bytesView: () => Uint8Array;
	}

	interface GifencModule {
		GIFEncoder: (opts?: { auto?: boolean }) => GifEncoderInstance;
		quantize: (
			rgba: Uint8Array | Uint8ClampedArray,
			maxColors: number,
			options?: { format?: string; oneBitAlpha?: boolean; clearAlphaThreshold?: number }
		) => number[][];
		applyPalette: (
			rgba: Uint8Array | Uint8ClampedArray,
			palette: number[][],
			format?: string
		) => Uint8Array;
	}

	const gifenc: GifencModule;
	export default gifenc;
}
