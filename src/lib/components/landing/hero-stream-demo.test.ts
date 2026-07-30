import { describe, expect, it } from 'vitest';
import {
	LANDING_DEMO_STATES,
	beginPetCrossfade,
	createPetCrossfadeLayer,
	finishPetCrossfade,
	nextLandingDemoState,
	revealPetCrossfade
} from './hero-stream-demo';

describe('nextLandingDemoState', () => {
	it('cycles through demo hype states', () => {
		expect(nextLandingDemoState('idle')).toBe('active');
		expect(nextLandingDemoState('feral')).toBe('idle');
	});

	it('falls back to hyped for unknown state', () => {
		expect(nextLandingDemoState('unknown' as 'idle')).toBe('hyped');
	});

	it('includes all four pet states', () => {
		expect(LANDING_DEMO_STATES).toEqual(['idle', 'active', 'hyped', 'feral']);
	});
});

describe('pet crossfade', () => {
	it('starts with a single visible layer', () => {
		const layer = createPetCrossfadeLayer('hyped', '/pets/hyped.webp', 1, true);
		expect(layer).toEqual({
			id: 1,
			state: 'hyped',
			src: '/pets/hyped.webp',
			visible: true
		});
	});

	it('queues an incoming layer hidden so fade-in can animate', () => {
		const current = [createPetCrossfadeLayer('idle', '/pets/idle.webp', 1, true)];
		const next = beginPetCrossfade(current, 'active', '/pets/active.webp', 2);
		expect(next).toHaveLength(2);
		expect(next[0]).toMatchObject({ state: 'idle', visible: false });
		expect(next[1]).toMatchObject({ state: 'active', visible: false, id: 2 });
	});

	it('reveals the incoming layer for fade-in', () => {
		const queued = beginPetCrossfade(
			[createPetCrossfadeLayer('idle', '/pets/idle.webp', 1, true)],
			'active',
			'/pets/active.webp',
			2
		);
		expect(revealPetCrossfade(queued, 2)).toEqual([
			createPetCrossfadeLayer('idle', '/pets/idle.webp', 1, false),
			createPetCrossfadeLayer('active', '/pets/active.webp', 2, true)
		]);
	});

	it('drops finished outgoing layers and keeps the active pet', () => {
		const layers = revealPetCrossfade(
			beginPetCrossfade(
				[createPetCrossfadeLayer('idle', '/pets/idle.webp', 1, true)],
				'active',
				'/pets/active.webp',
				2
			),
			2
		);
		expect(finishPetCrossfade(layers, 1)).toEqual([
			createPetCrossfadeLayer('active', '/pets/active.webp', 2, true)
		]);
	});
});
