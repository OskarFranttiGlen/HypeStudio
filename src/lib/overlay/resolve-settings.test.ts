import { describe, expect, it } from 'vitest';
import { createDefaultConfig } from '$lib/components/dashboard/studio-config';
import {
	parseOverlayParamsWithDefaults,
	resolveOverlayPlacement,
	resolvePetSlots,
	resolvePetSrc
} from './resolve-settings';

describe('resolvePetSlots', () => {
	it('returns default pets when config is null', () => {
		const pets = resolvePetSlots(null);
		expect(resolvePetSrc('idle', pets)).toBe('/pets/idle.webp');
		expect(resolvePetSrc('feral', pets)).toBe('/pets/feral.webp');
	});

	it('uses customSrc when pet mode is custom', () => {
		const config = createDefaultConfig();
		config.levels.hyped.pet = {
			mode: 'custom',
			defaultSrc: '/pets/hyped.webp',
			customSrc: 'https://cdn.example/pet-hyped.png',
			customName: 'hyped.png'
		};

		const pets = resolvePetSlots(config);
		expect(resolvePetSrc('hyped', pets)).toBe('https://cdn.example/pet-hyped.png');
		expect(resolvePetSrc('idle', pets)).toBe('/pets/idle.webp');
	});
});

describe('resolveOverlayPlacement', () => {
	it('reads corner, scale, opacity, and hype bar from studio config', () => {
		const config = createDefaultConfig();
		config.overlay = { corner: 'top-left', scale: 120, opacity: 75, hypeBar: false };

		expect(resolveOverlayPlacement(config)).toEqual({
			corner: 'top-left',
			scale: 120,
			opacity: 75,
			hypeBar: false
		});
	});

	it('falls back to defaults when config is null', () => {
		expect(resolveOverlayPlacement(null)).toEqual({
			corner: 'bottom-right',
			scale: 100,
			opacity: 100,
			hypeBar: true
		});
	});
});

describe('parseOverlayParamsWithDefaults', () => {
	const placement = { corner: 'top-left' as const, scale: 120, opacity: 80, hypeBar: false };

	it('uses studio placement when query params are absent', () => {
		expect(parseOverlayParamsWithDefaults(new URLSearchParams(), placement)).toEqual({
			pos: 'tl',
			scale: 1.2,
			opacity: 0.8,
			bg: null,
			bar: false
		});
	});

	it('prefers explicit query params over studio placement', () => {
		expect(
			parseOverlayParamsWithDefaults(
				new URLSearchParams('pos=br&scale=2&opacity=0.5&bar=1'),
				placement
			)
		).toEqual({
			pos: 'br',
			scale: 2,
			opacity: 0.5,
			bg: null,
			bar: true
		});
	});

	it('ignores placement when null', () => {
		expect(parseOverlayParamsWithDefaults(new URLSearchParams(), null)).toEqual({
			pos: 'br',
			scale: 1,
			opacity: 1,
			bg: null,
			bar: null
		});
	});
});
