import { describe, expect, it } from 'vitest';
import { createDefaultConfig } from '$lib/components/dashboard/studio-config';
import { applyLiveHypeFromPoll, studio } from '$lib/components/dashboard/studio-store.svelte';
import { shouldSeedHypeFromInitial } from './live-hype';

describe('dashboard shell hype seed', () => {
	it('seeds studio from shell hypeState only while store is still default', () => {
		studio.config = createDefaultConfig();
		studio.sessionScore = 0;
		studio.liveHypeState = null;

		const shellHype = { state: 'active', score: 20 };
		expect(shouldSeedHypeFromInitial(studio)).toBe(true);
		if (shellHype && shouldSeedHypeFromInitial(studio)) {
			applyLiveHypeFromPoll(shellHype.state as 'active', shellHype.score);
		}

		expect(studio.sessionScore).toBe(20);
		expect(studio.liveHypeState).toBe('active');
	});

	it('does not overwrite fresher poll data when shell returns late', () => {
		studio.sessionScore = 88;
		studio.liveHypeState = 'hyped';

		const shellHype = { state: 'idle', score: 0 };
		if (shellHype && shouldSeedHypeFromInitial(studio)) {
			applyLiveHypeFromPoll(shellHype.state as 'idle', shellHype.score);
		}

		expect(studio.sessionScore).toBe(88);
		expect(studio.liveHypeState).toBe('hyped');
	});
});
