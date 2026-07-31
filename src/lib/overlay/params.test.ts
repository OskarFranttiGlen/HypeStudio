import { describe, expect, it } from 'vitest';
import {
	buildOverlayUrl,
	cornerToPos,
	parseOverlayParams,
	posToCornerStyle,
	posToPetTransform
} from './params';

describe('overlay params', () => {
	it('parses position, scale, and opacity with defaults', () => {
		expect(parseOverlayParams(new URLSearchParams())).toEqual({
			pos: 'br',
			scale: 1,
			opacity: 1,
			bg: null,
			bar: null
		});

		expect(
			parseOverlayParams(new URLSearchParams('pos=tl&scale=1.5&opacity=0.8&bg=00ff00'))
		).toEqual({
			pos: 'tl',
			scale: 1.5,
			opacity: 0.8,
			bg: '#00ff00',
			bar: null
		});
	});

	it('parses the hype bar toggle override', () => {
		expect(parseOverlayParams(new URLSearchParams('bar=0')).bar).toBe(false);
		expect(parseOverlayParams(new URLSearchParams('bar=1')).bar).toBe(true);
		expect(parseOverlayParams(new URLSearchParams('bar=yes')).bar).toBeNull();
		expect(parseOverlayParams(new URLSearchParams()).bar).toBeNull();
	});

	it('maps studio corner to OBS position and CSS anchors', () => {
		expect(cornerToPos('bottom-right')).toBe('br');
		expect(posToCornerStyle('br')).toMatchObject({
			top: 'auto',
			right: '1.5rem',
			bottom: '1.5rem',
			left: 'auto'
		});
		expect(posToCornerStyle('tl')).toMatchObject({
			top: '1.5rem',
			right: 'auto',
			bottom: 'auto',
			left: '1.5rem'
		});
	});

	it('builds stable user-based OBS URL with placement query', () => {
		expect(
			buildOverlayUrl('http://localhost:5173', '00000000-0000-4000-8000-000000000001', {
				corner: 'bottom-right',
				scale: 120,
				opacity: 90,
				hypeBar: true
			})
		).toBe(
			'http://localhost:5173/overlay/00000000-0000-4000-8000-000000000001?pos=br&scale=1.2&opacity=0.9&bar=1'
		);
	});

	it('clamps scale and opacity to valid ranges', () => {
		expect(parseOverlayParams(new URLSearchParams('scale=99&opacity=-5'))).toEqual({
			pos: 'br',
			scale: 3,
			opacity: 0.1,
			bg: null,
			bar: null
		});
		expect(parseOverlayParams(new URLSearchParams('scale=abc&opacity=xyz'))).toEqual({
			pos: 'br',
			scale: 1,
			opacity: 1,
			bg: null,
			bar: null
		});
	});

	it('rejects invalid pos and bg, maps all corners and positions', () => {
		expect(parseOverlayParams(new URLSearchParams('pos=diagonal&bg=nothex')).pos).toBe('br');
		expect(parseOverlayParams(new URLSearchParams('pos=diagonal&bg=nothex')).bg).toBeNull();

		expect(cornerToPos('top-left')).toBe('tl');
		expect(cornerToPos('top-right')).toBe('tr');
		expect(cornerToPos('bottom-left')).toBe('bl');

		expect(posToCornerStyle('tr')).toMatchObject({ top: '1.5rem', right: '1.5rem' });
		expect(posToCornerStyle('bl')).toMatchObject({ bottom: '1.5rem', left: '1.5rem' });
		expect(posToCornerStyle('center')).toMatchObject({
			top: '50%',
			left: '50%',
			transform: 'translate(-50%, -50%)'
		});
	});

	it('lifts bottom-anchored pets only when the hype bar is on', () => {
		const lift = 'translateY(calc(-48px * var(--overlay-scale, 1)))';
		expect(posToPetTransform('br', true)).toBe(lift);
		expect(posToPetTransform('bl', true)).toBe(lift);
		expect(posToPetTransform('tr', true)).toBe('none');
		expect(posToPetTransform('br', false)).toBe('none');
		expect(posToPetTransform('center', true)).toBe('translate(-50%, -50%)');
	});

	it('strips trailing slash from base URL', () => {
		expect(
			buildOverlayUrl('https://hypestudio.app/', '00000000-0000-4000-8000-000000000001', {
				corner: 'top-left',
				scale: 100,
				opacity: 100,
				hypeBar: false
			})
		).toBe(
			'https://hypestudio.app/overlay/00000000-0000-4000-8000-000000000001?pos=tl&scale=1&opacity=1&bar=0'
		);
	});
});
