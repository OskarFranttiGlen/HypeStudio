import { render } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import { createDefaultConfig } from '$lib/components/dashboard/studio-config';
import { hydrateStudioConfig, studio } from '$lib/components/dashboard/studio-store.svelte';
import HydrateEffectHarness from './test-harness/HydrateEffectHarness.svelte';

describe('auth-bypass hydrate $effect', () => {
	it('survives repeated hydrateStudioConfig when writes are untracked', async () => {
		studio.config = createDefaultConfig();
		studio.configEpoch = 0;
		studio.levelErrors = [];

		expect(() =>
			render(HydrateEffectHarness, {
				props: { authBypass: true, untrackHydrate: true }
			})
		).not.toThrow();

		await vi.waitFor(() => {
			expect(studio.configEpoch).toBeGreaterThan(0);
		});
		const afterMount = studio.configEpoch;
		hydrateStudioConfig(createDefaultConfig());
		expect(studio.configEpoch).toBe(afterMount + 1);
	});
});
