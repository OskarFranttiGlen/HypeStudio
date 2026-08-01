import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import FutureEnhancementsView from './FutureEnhancementsView.svelte';
import { FUTURE_ENHANCEMENTS } from './future-enhancements';
import type { FutureEnhancement } from './future-enhancements';

describe('FutureEnhancementsView', () => {
	it('shows an empty waiting state when no items are listed yet', () => {
		render(FutureEnhancementsView, { props: { items: [] } });

		expect(screen.getByRole('heading', { name: /Future enhancements/i })).toBeVisible();
		expect(screen.getByText(/Items will appear here soon/i)).toBeVisible();
	});

	it('lists provided future enhancement items', () => {
		const items: FutureEnhancement[] = [
			{
				id: 'sample',
				title: 'Sample idea',
				summary: 'Placeholder summary for the catalog.',
				Icon: FUTURE_ENHANCEMENTS[0]!.Icon
			}
		];
		render(FutureEnhancementsView, { props: { items } });

		expect(screen.getByRole('heading', { name: 'Sample idea' })).toBeVisible();
		expect(screen.getByText(/Placeholder summary for the catalog/i)).toBeVisible();
		expect(screen.queryByText(/Items will appear here soon/i)).not.toBeInTheDocument();
	});

	it('renders the roadmap pitch, icons, and concept mocks from the catalog', () => {
		render(FutureEnhancementsView, { props: { items: FUTURE_ENHANCEMENTS } });

		expect(screen.getByText(/viewership is the target audience/i)).toBeVisible();
		expect(screen.getByRole('heading', { name: /Interactive pets/i })).toBeVisible();
		expect(screen.getByRole('heading', { name: /Streamer battles/i })).toBeVisible();
		expect(screen.getByRole('heading', { name: /Character customization/i })).toBeVisible();
		expect(
			screen.getByRole('img', { name: /Kick browse with hype-colored outlines/i })
		).toBeVisible();
		expect(
			screen.getByRole('img', { name: /pixel character customization/i })
		).toBeVisible();
		expect(
			screen.getByRole('img', { name: /Interactive pets via kicks.*concept mock/i })
		).toBeVisible();
		expect(screen.getByLabelText(/Streamer pets battling — concept video/i)).toBeVisible();
		expect(
			screen.getByRole('img', { name: /Avatars \(pets\) vs meters concept mock/i })
		).toBeVisible();
		const icons = document.querySelectorAll('.future-enhancements-icon');
		expect(icons).toHaveLength(FUTURE_ENHANCEMENTS.length);
	});
});
