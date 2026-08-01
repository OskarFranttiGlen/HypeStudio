import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import FutureEnhancementsView from './FutureEnhancementsView.svelte';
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
				summary: 'Placeholder summary for the catalog.'
			}
		];
		render(FutureEnhancementsView, { props: { items } });

		expect(screen.getByRole('heading', { name: 'Sample idea' })).toBeVisible();
		expect(screen.getByText(/Placeholder summary for the catalog/i)).toBeVisible();
		expect(screen.queryByText(/Items will appear here soon/i)).not.toBeInTheDocument();
	});
});
