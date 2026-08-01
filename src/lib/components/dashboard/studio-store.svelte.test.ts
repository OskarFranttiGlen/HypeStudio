import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	applyDecayThresholds,
	applyLiveHypeFromPoll,
	beginPreviewScrub,
	clearPetUpload,
	currentHypeState,
	endPreviewScrub,
	flashSaved,
	hydrateStudioConfig,
	patchConfig,
	resetConfig,
	setHasLiveSession,
	setOverlayOwnerId,
	setSessionScore,
	setSessionVibe,
	studio,
	toggleLevelVibe,
	updateLevelMeta,
	updateLevelMinScore,
	uploadPet
} from './studio-store.svelte';
import { createDefaultConfig, type ChatSentiment } from './studio-config';

describe('studio store', () => {
	beforeEach(() => {
		vi.useFakeTimers();
		resetConfig();
		vi.advanceTimersByTime(2500);
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('setSessionScore clamps negatives and updates derived hype state', () => {
		setSessionScore(-5);
		expect(studio.sessionScore).toBe(0);
		setSessionScore(500);
		expect(studio.sessionScore).toBe(500);
		expect(currentHypeState()).toBe('feral');
	});

	it('setSessionVibe drives state via configured vibes', () => {
		setSessionScore(0);
		setSessionVibe('hyped' as ChatSentiment);
		expect(currentHypeState()).toBe('hyped');
		setSessionVibe(null);
		expect(currentHypeState()).toBe('idle');
	});

	it('liveHypeState overrides derived state until simulator changes score', () => {
		setSessionScore(0);
		setSessionVibe(null);
		studio.liveHypeState = 'feral';
		expect(currentHypeState()).toBe('feral');
		setSessionScore(10);
		expect(studio.liveHypeState).toBeNull();
		expect(currentHypeState()).toBe('idle');
	});

	it('patchConfig merges partial updates', () => {
		patchConfig({ windowSeconds: 45 });
		expect(studio.config.windowSeconds).toBe(45);
		patchConfig({ features: { ...studio.config.features, soundAlerts: false } });
		expect(studio.config.features.soundAlerts).toBe(false);
	});

	it('updateLevelMinScore rejects invalid thresholds and accepts valid ones', () => {
		const before = studio.config.levels.hyped.minScore;
		updateLevelMinScore('active', 9999);
		expect(studio.levelErrors.length).toBeGreaterThan(0);
		expect(studio.config.levels.active.minScore).not.toBe(9999);

		studio.levelErrors = [];
		updateLevelMinScore('hyped', before + 10);
		expect(studio.levelErrors).toEqual([]);
		expect(studio.config.levels.hyped.minScore).toBe(before + 10);
	});

	it('toggleLevelVibe blocks double-assignment of a vibe', () => {
		const conflictVibe = studio.config.levels.hyped.vibes[0];
		if (!conflictVibe) throw new Error('expected hyped vibe in default config');
		toggleLevelVibe('active', conflictVibe);
		expect(studio.levelErrors[0]).toContain('assigned to both');
	});

	it('toggleLevelVibe removes an existing vibe from its state', () => {
		const owned = studio.config.levels.hyped.vibes[0];
		if (!owned) throw new Error('expected hyped vibe in default config');
		toggleLevelVibe('hyped', owned);
		expect(studio.config.levels.hyped.vibes).not.toContain(owned);
	});

	it('updateLevelMeta merges label and hint', () => {
		updateLevelMeta('feral', { label: 'Max chaos' });
		expect(studio.config.levels.feral.label).toBe('Max chaos');
	});

	it('applyDecayThresholds updates active/hyped/feral minScore from overlay poll', () => {
		applyDecayThresholds({ t1: 15, t2: 55, t3: 110 });
		expect(studio.config.levels.active.minScore).toBe(15);
		expect(studio.config.levels.hyped.minScore).toBe(55);
		expect(studio.config.levels.feral.minScore).toBe(110);
		expect(studio.levelErrors).toEqual([]);
	});

	it('hydrateStudioConfig increments configEpoch on each apply', () => {
		const before = studio.configEpoch;
		hydrateStudioConfig(createDefaultConfig());
		expect(studio.configEpoch).toBe(before + 1);
		hydrateStudioConfig(createDefaultConfig());
		expect(studio.configEpoch).toBe(before + 2);
	});

	it('uploadPet rejects oversized/invalid files and stores valid ones', async () => {
		vi.useRealTimers();
		const fetchMock = vi.fn().mockResolvedValue({
			ok: true,
			json: async () => ({
				pet: {
					mode: 'custom',
					defaultSrc: '/pets/idle.webp',
					customSrc: 'https://cdn.example/idle.png',
					customName: 'pet.png'
				},
				publicUrl: 'https://cdn.example/idle.png'
			})
		});
		vi.stubGlobal('fetch', fetchMock);

		const badFile = new File(['x'], 'pet.txt', { type: 'text/plain' });
		expect(await uploadPet('idle', badFile)).toBe('Use an image under 2MB');

		const goodFile = new File([new Uint8Array([1, 2, 3])], 'pet.png', { type: 'image/png' });
		expect(await uploadPet('idle', goodFile)).toBeNull();
		expect(studio.config.levels.idle.pet.mode).toBe('custom');
		expect(studio.config.levels.idle.pet.customSrc).toBe('https://cdn.example/idle.png');
		expect(fetchMock).toHaveBeenCalledWith(
			'/api/studio/pets/upload',
			expect.objectContaining({ method: 'POST' })
		);

		fetchMock.mockResolvedValueOnce({
			ok: true,
			json: async () => ({
				pet: {
					mode: 'default',
					defaultSrc: '/pets/idle.webp',
					customSrc: null,
					customName: null
				}
			})
		});
		await clearPetUpload('idle');
		expect(studio.config.levels.idle.pet.mode).toBe('default');
		expect(fetchMock).toHaveBeenCalledWith('/api/studio/pets/idle', { method: 'DELETE' });

		vi.unstubAllGlobals();
		vi.useFakeTimers();
	});

	it('flashSaved persists full studio config then shows saved message', async () => {
		const fetchMock = vi.fn().mockResolvedValue({ ok: true });
		vi.stubGlobal('fetch', fetchMock);
		patchConfig({ petName: 'Saved Pet', windowSeconds: 42 });

		await flashSaved('Saved');

		expect(fetchMock).toHaveBeenCalledWith('/api/studio/config', {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json' },
			body: expect.any(String)
		});
		const body = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body));
		expect(body.petName).toBe('Saved Pet');
		expect(body.windowSeconds).toBe(42);
		expect(studio.saveMessage).toBe('Saved');
		vi.advanceTimersByTime(2100);
		expect(studio.saveMessage).toBe('');
		vi.unstubAllGlobals();
	});

	it('setOverlayOwnerId does not publish stale idle state on mount', async () => {
		const postMessage = vi.fn();
		vi.stubGlobal(
			'BroadcastChannel',
			class {
				postMessage = postMessage;
			}
		);
		setOverlayOwnerId('user-1');
		await Promise.resolve();
		expect(postMessage).not.toHaveBeenCalled();
		vi.unstubAllGlobals();
	});

	it('intentional score scrub publishes via BroadcastChannel', async () => {
		const postMessage = vi.fn();
		vi.stubGlobal(
			'BroadcastChannel',
			class {
				postMessage = postMessage;
			}
		);
		setOverlayOwnerId('user-1');
		setSessionScore(77);
		await vi.waitFor(() => {
			expect(postMessage).toHaveBeenCalledWith(
				expect.objectContaining({ type: 'hype', userId: 'user-1', score: 77 })
			);
		});
		vi.unstubAllGlobals();
	});

	it('blocks local score scrub while live unless preview scrub is active', () => {
		setHasLiveSession(true);
		setSessionScore(120);
		expect(studio.sessionScore).toBe(0);
		beginPreviewScrub();
		setSessionScore(120);
		expect(studio.sessionScore).toBe(120);
		expect(studio.previewScrub).toBe(true);
		applyLiveHypeFromPoll('idle', 0);
		expect(studio.sessionScore).toBe(120);
		endPreviewScrub();
		applyLiveHypeFromPoll('active', 20);
		expect(studio.sessionScore).toBe(20);
	});

	it('resetConfig restores defaults and flashes message', () => {
		patchConfig({ windowSeconds: 99 });
		resetConfig();
		expect(studio.config).toEqual(createDefaultConfig());
		expect(studio.saveMessage).toBe('Reset to defaults');
	});
});
