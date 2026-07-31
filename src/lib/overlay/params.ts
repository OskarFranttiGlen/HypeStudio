export type OverlayPos = 'tl' | 'tr' | 'bl' | 'br' | 'center';

export type OverlayCorner = 'bottom-left' | 'bottom-right' | 'top-left' | 'top-right';

export interface OverlayParams {
	pos: OverlayPos;
	scale: number;
	opacity: number;
	bg: string | null;
	/** Hype bar override: null = fall back to studio placement setting. */
	bar: boolean | null;
}

export interface OverlayPlacement {
	corner: OverlayCorner;
	/** Percent 50–150 */
	scale: number;
	/** Percent 10–100 */
	opacity: number;
	hypeBar: boolean;
}

const POS_VALUES = new Set<OverlayPos>(['tl', 'tr', 'bl', 'br', 'center']);

export function parseOverlayParams(search: URLSearchParams): OverlayParams {
	const rawPos = search.get('pos');
	const pos = rawPos && POS_VALUES.has(rawPos as OverlayPos) ? (rawPos as OverlayPos) : 'br';

	const scale = clamp(Number(search.get('scale') ?? 1), 0.5, 3, 1);
	const opacity = clamp(Number(search.get('opacity') ?? 1), 0.1, 1, 1);

	const rawBg = search.get('bg');
	const bg = rawBg && /^[0-9a-fA-F]{6}$/.test(rawBg) ? `#${rawBg}` : null;

	const rawBar = search.get('bar');
	const bar = rawBar === '1' ? true : rawBar === '0' ? false : null;

	return { pos, scale, opacity, bg, bar };
}

export function cornerToPos(corner: OverlayCorner): OverlayPos {
	switch (corner) {
		case 'top-left':
			return 'tl';
		case 'top-right':
			return 'tr';
		case 'bottom-left':
			return 'bl';
		case 'bottom-right':
			return 'br';
	}
}

export function posToCornerStyle(pos: OverlayPos): {
	top: string;
	right: string;
	bottom: string;
	left: string;
	transform: string;
} {
	const inset = '1.5rem';
	switch (pos) {
		case 'tl':
			return { top: inset, right: 'auto', bottom: 'auto', left: inset, transform: 'none' };
		case 'tr':
			return { top: inset, right: inset, bottom: 'auto', left: 'auto', transform: 'none' };
		case 'bl':
			return { top: 'auto', right: 'auto', bottom: inset, left: inset, transform: 'none' };
		case 'center':
			return {
				top: '50%',
				right: 'auto',
				bottom: 'auto',
				left: '50%',
				transform: 'translate(-50%, -50%)'
			};
		case 'br':
		default:
			return { top: 'auto', right: inset, bottom: inset, left: 'auto', transform: 'none' };
	}
}

/**
 * Pet container transform. When the hype bar is on, bottom-anchored pets lift so
 * the bar lands in the freed strip at the screen edge instead of clipping off-screen.
 */
export function posToPetTransform(pos: OverlayPos, barLift: boolean): string {
	if (barLift && (pos === 'bl' || pos === 'br')) {
		return 'translateY(calc(-48px * var(--overlay-scale, 1)))';
	}
	return posToCornerStyle(pos).transform;
}

/** Stable OBS browser-source URL keyed by auth user id (not per-session). */
export function buildOverlayUrl(
	baseUrl: string,
	userId: string,
	placement: OverlayPlacement
): string {
	const origin = baseUrl.replace(/\/$/, '');
	const params = new URLSearchParams({
		pos: cornerToPos(placement.corner),
		scale: String(Number((placement.scale / 100).toFixed(2))),
		opacity: String(Number((placement.opacity / 100).toFixed(2))),
		bar: placement.hypeBar ? '1' : '0'
	});
	return `${origin}/overlay/${userId}?${params.toString()}`;
}

function clamp(value: number, min: number, max: number, fallback: number): number {
	if (!Number.isFinite(value)) return fallback;
	return Math.min(max, Math.max(min, value));
}
