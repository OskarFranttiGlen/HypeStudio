import { describe, expect, it } from 'vitest';
import {
	applyPetUpload,
	createDefaultConfig,
	petSrcFor,
	resetPetToDefault,
	resolveHypeState,
	resolvePetState,
	validateLevelThresholds,
	validateLevelVibes,
	applyHypePreset,
	hypePresetScores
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

describe('validateLevelVibes', () => {
	it('accepts default exclusive vibe tags', () => {
		const config = createDefaultConfig();
		expect(validateLevelVibes(config.levels).ok).toBe(true);
	});

	it('rejects duplicate vibe tags across pets', () => {
		const levels = createDefaultConfig().levels;
		levels.active.vibes = ['positive', 'hyped'];
		const result = validateLevelVibes(levels);
		expect(result.ok).toBe(false);
		expect(result.errors.some((e) => e.includes('hyped'))).toBe(true);
	});
});

describe('resolvePetState', () => {
	const levels = createDefaultConfig().levels;

	it('uses score ladder when vibe is null', () => {
		expect(resolvePetState(0, null, levels)).toBe('idle');
		expect(resolvePetState(20, null, levels)).toBe('active');
	});

	it('boosts via vibe when score is below that pet threshold', () => {
		expect(resolvePetState(10, 'hyped', levels)).toBe('hyped');
		expect(resolvePetState(10, 'angry', levels)).toBe('feral');
	});

	it('takes the more intense match when both score and vibe apply', () => {
		expect(resolvePetState(60, 'positive', levels)).toBe('hyped');
		expect(resolvePetState(15, 'angry', levels)).toBe('feral');
	});

	it('ignores vibe with no matching tag', () => {
		const tuned = createDefaultConfig().levels;
		tuned.feral.vibes = ['angry'];
		expect(resolvePetState(10, 'negative', tuned)).toBe('idle');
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

describe('hype presets', () => {
	it('applies relaxed and sensitive score ladders', () => {
		const base = createDefaultConfig().levels;
		expect(applyHypePreset(base, 'relaxed').feral.minScore).toBe(240);
		expect(applyHypePreset(base, 'sensitive').active.minScore).toBe(10);
		expect(hypePresetScores('default').hyped).toBe(60);
	});
});

describe('pet slots', () => {
	it('uses default src until custom upload applied', () => {
		const pet = createDefaultConfig().levels.hyped.pet;
		expect(petSrcFor(pet)).toBe('/pets/hyped.webp');
		const uploaded = applyPetUpload(pet, 'data:image/png;base64,abc', 'cool.png');
		expect(petSrcFor(uploaded)).toContain('data:image/png');
		expect(resetPetToDefault(uploaded).mode).toBe('default');
	});
});
