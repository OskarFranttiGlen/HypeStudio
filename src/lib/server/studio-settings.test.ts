import { describe, expect, it } from 'vitest';
import { createDefaultConfig, createDefaultPet } from '$lib/components/dashboard/studio-config';
import {
	clearPetForState,
	loadStudioSettings,
	mergeStudioConfigWithSession,
	parseStudioConfig,
	serializeStudioConfig,
	updatePetForState,
	upsertStudioSettings
} from './studio-settings';

describe('studio-settings serializers', () => {
	it('serializeStudioConfig strips data URLs from customSrc', () => {
		const config = createDefaultConfig();
		config.levels.idle.pet = {
			mode: 'custom',
			defaultSrc: '/pets/idle.webp',
			customSrc: 'data:image/png;base64,abc',
			customName: 'mine.png'
		};

		const serialized = serializeStudioConfig(config);
		expect(serialized.levels.idle.pet.customSrc).toBeNull();
		expect(serialized.levels.idle.pet.customName).toBe('mine.png');
	});

	it('parseStudioConfig accepts valid full config', () => {
		const config = createDefaultConfig();
		config.petName = 'Streamer Pet';
		config.overlay.scale = 75;

		const result = parseStudioConfig(config);
		expect(result.ok).toBe(true);
		if (!result.ok) return;
		expect(result.value.petName).toBe('Streamer Pet');
		expect(result.value.overlay.scale).toBe(75);
	});

	it('parseStudioConfig rejects invalid bodies', () => {
		expect(parseStudioConfig(null).ok).toBe(false);
		expect(parseStudioConfig({ petName: 1 }).ok).toBe(false);
		expect(parseStudioConfig({ ...createDefaultConfig(), windowSeconds: 5 }).ok).toBe(false);
	});

	it('parseStudioConfig strips data URLs from customSrc', () => {
		const raw = createDefaultConfig();
		raw.levels.active.pet.customSrc = 'data:image/webp;base64,xyz';
		raw.levels.active.pet.mode = 'custom';

		const result = parseStudioConfig(raw);
		expect(result.ok).toBe(true);
		if (!result.ok) return;
		expect(result.value.levels.active.pet.customSrc).toBeNull();
	});

	it('parseStudioConfig rejects inverted thresholds', () => {
		const raw = createDefaultConfig();
		raw.levels.active.minScore = 200;
		const result = parseStudioConfig(raw);
		expect(result.ok).toBe(false);
	});
});

describe('mergeStudioConfigWithSession', () => {
	it('applies session thresholds over stored studio config', () => {
		const stored = createDefaultConfig();
		stored.petName = 'Kept';
		stored.overlay.opacity = 50;

		const merged = mergeStudioConfigWithSession(stored, {
			windowSeconds: 55,
			thresholds: { active: 12, hyped: 44, feral: 130 },
			captionEnabled: true
		});

		expect(merged.petName).toBe('Kept');
		expect(merged.overlay.opacity).toBe(50);
		expect(merged.windowSeconds).toBe(55);
		expect(merged.levels.active.minScore).toBe(12);
	});

	it('returns stored config unchanged when session payload missing', () => {
		const stored = createDefaultConfig();
		stored.petName = 'Only Studio';
		expect(mergeStudioConfigWithSession(stored, null).petName).toBe('Only Studio');
	});
});

describe('studio-settings persistence', () => {
	it('loadStudioSettings returns null when row missing', async () => {
		const supabase = {
			from: () => ({
				select: () => ({
					eq: () => ({
						maybeSingle: () => Promise.resolve({ data: null })
					})
				})
			})
		};

		await expect(loadStudioSettings(supabase as never, 'user-1')).resolves.toBeNull();
	});

	it('loadStudioSettings parses stored config json', async () => {
		const stored = createDefaultConfig();
		stored.features.geminiSummaries = false;

		const supabase = {
			from: () => ({
				select: () => ({
					eq: () => ({
						maybeSingle: () =>
							Promise.resolve({
								data: { auth_user_id: 'user-1', config: serializeStudioConfig(stored) }
							})
					})
				})
			})
		};

		const loaded = await loadStudioSettings(supabase as never, 'user-1');
		expect(loaded?.features.geminiSummaries).toBe(false);
	});

	it('upsertStudioSettings writes stripped config for user', async () => {
		let upserted: unknown;
		const config = createDefaultConfig();
		config.levels.feral.pet = {
			...createDefaultPet('feral'),
			mode: 'custom',
			customSrc: 'data:image/png;base64,huge',
			customName: 'feral.png'
		};

		const supabase = {
			from: () => ({
				upsert: (row: unknown) => {
					upserted = row;
					return Promise.resolve({ error: null });
				}
			})
		};

		await upsertStudioSettings(supabase as never, 'user-1', config);

		expect(upserted).toEqual({
			auth_user_id: 'user-1',
			config: expect.objectContaining({
				petName: config.petName,
				levels: expect.objectContaining({
					feral: expect.objectContaining({
						pet: expect.objectContaining({ customSrc: null, customName: 'feral.png' })
					})
				})
			})
		});
	});
});

describe('studio-settings pet slot helpers', () => {
	it('updatePetForState upserts custom pet into stored config', async () => {
		let upserted: unknown;
		const supabase = {
			from: () => ({
				select: () => ({
					eq: () => ({
						maybeSingle: () => Promise.resolve({ data: null })
					})
				}),
				upsert: (row: unknown) => {
					upserted = row;
					return Promise.resolve({ error: null });
				}
			})
		};
		const pet = {
			mode: 'custom' as const,
			defaultSrc: '/pets/idle.webp',
			customSrc: 'https://cdn.example/idle.png',
			customName: 'mine.png'
		};

		const result = await updatePetForState(supabase as never, 'user-1', 'idle', pet);
		expect(result).toEqual(pet);
		expect(upserted).toEqual(
			expect.objectContaining({
				auth_user_id: 'user-1',
				config: expect.objectContaining({
					levels: expect.objectContaining({
						idle: expect.objectContaining({ pet })
					})
				})
			})
		);
	});

	it('clearPetForState resets custom pet slot', async () => {
		const stored = createDefaultConfig();
		stored.levels.idle.pet = {
			mode: 'custom',
			defaultSrc: '/pets/idle.webp',
			customSrc: 'https://cdn.example/idle.png',
			customName: 'mine.png'
		};
		const supabase = {
			from: () => ({
				select: () => ({
					eq: () => ({
						maybeSingle: () => Promise.resolve({ data: { config: serializeStudioConfig(stored) } })
					})
				}),
				upsert: () => Promise.resolve({ error: null })
			})
		};

		const result = await clearPetForState(supabase as never, 'user-1', 'idle');
		expect(result.mode).toBe('default');
		expect(result.customSrc).toBeNull();
	});
});
