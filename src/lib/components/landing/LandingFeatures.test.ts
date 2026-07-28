import { render, screen, within } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import LandingFeatures from './LandingFeatures.svelte';

describe('LandingFeatures', () => {
	it('describes every core product capability', () => {
		render(LandingFeatures);

		const features = screen.getByRole('region', { name: 'Features' });
		expect(within(features).getAllByRole('article')).toHaveLength(4);
		expect(within(features).getByRole('heading', { name: 'Hype Pet' })).toBeVisible();
		expect(within(features).getByRole('heading', { name: 'Weighted Hype Engine' })).toBeVisible();
		expect(within(features).getByRole('heading', { name: 'AI Sentiment' })).toBeVisible();
		expect(within(features).getByRole('heading', { name: 'Clip Timestamps' })).toBeVisible();
	});
});
