import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import HypeScoreChartCard from './HypeScoreChartCard.svelte';

describe('HypeScoreChartCard', () => {
	it('shows empty state when timeline has no samples', () => {
		render(HypeScoreChartCard, { props: { timeline: [] } });

		expect(screen.getByText('No samples yet.')).toBeVisible();
		expect(screen.queryByRole('group', { name: 'Hype score chart' })).toBeNull();
	});

	it('renders line chart when timeline has samples', () => {
		render(HypeScoreChartCard, {
			props: {
				timeline: [
					{ minute: 0, score: 10, state: 'active' },
					{ minute: 5, score: 40, state: 'hyped' }
				]
			}
		});

		expect(screen.getByRole('group', { name: 'Hype score chart' })).toBeVisible();
		expect(screen.queryByText('No samples yet.')).toBeNull();
	});
});
