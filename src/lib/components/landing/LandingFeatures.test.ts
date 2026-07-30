import { render, screen, within } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import LandingFeatures from './LandingFeatures.svelte';

describe('LandingFeatures', () => {
	it('describes every core product capability', () => {
		render(LandingFeatures);

		const features = screen.getByRole('region', { name: 'Features' });
		expect(within(features).getAllByRole('article')).toHaveLength(4);
		expect(within(features).getByRole('heading', { name: 'Living overlay pet' })).toBeVisible();
		expect(within(features).getByRole('heading', { name: 'Smart hype scoring' })).toBeVisible();
		expect(within(features).getByRole('heading', { name: 'Instant vibe reads' })).toBeVisible();
		expect(within(features).getByRole('heading', { name: 'Clip-ready moments' })).toBeVisible();
		expect(features.textContent?.toLowerCase()).not.toContain('gemini');
	});
});
