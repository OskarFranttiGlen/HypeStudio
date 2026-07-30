import { describe, expect, it } from 'vitest';
import {
	applyPetUpload,
	createDefaultConfig,
	petSrcFor,
	resetPetToDefault,
	resolveHypeState,
	validateLevelThresholds
} from './studio-config';

describe('validateLevelThresholds', () => {
	it('accepts default ordered thresholds', () => {
		const config = createDefaultConfig();
		expect(validateLevelThresholds(config.levels).ok).toBe(true);
	});

	it('rejects inverted hyped/feral order', () => {
		const levels = createDefaultConfig().levels;
		levels.hyped.minScore = 200;
		levels.feral.minScore = 100;
		const result = validateLevelThresholds(levels);
		expect(result.ok).toBe(false);
		expect(result.errors.some((e) => e.includes('Hyped'))).toBe(true);
	});

	it('requires idle minimum of 0', () => {
		const levels = createDefaultConfig().levels;
		levels.idle.minScore = 5;
		expect(validateLevelThresholds(levels).ok).toBe(false);
	});
});

describe('resolveHypeState', () => {
	const levels = createDefaultConfig().levels;

	it('maps score bands to states', () => {
		expect(resolveHypeState(0, levels)).toBe('idle');
		expect(resolveHypeState(15, levels)).toBe('active');
		expect(resolveHypeState(60, levels)).toBe('hyped');
		expect(resolveHypeState(180, levels)).toBe('feral');
	});

	it('reacts when thresholds change', () => {
		const tuned = createDefaultConfig().levels;
		tuned.active.minScore = 50;
		tuned.hyped.minScore = 100;
		tuned.feral.minScore = 150;
		expect(resolveHypeState(60, tuned)).toBe('active');
		expect(resolveHypeState(120, tuned)).toBe('hyped');
	});
});

describe('pet slots', () => {
	it('uses default src until custom upload applied', () => {
		const pet = createDefaultConfig().levels.hyped.pet;
		expect(petSrcFor(pet)).toBe('/pets/default-hyped.svg');
		const uploaded = applyPetUpload(pet, 'data:image/png;base64,abc', 'cool.png');
		expect(petSrcFor(uploaded)).toContain('data:image/png');
		expect(resetPetToDefault(uploaded).mode).toBe('default');
	});
});
