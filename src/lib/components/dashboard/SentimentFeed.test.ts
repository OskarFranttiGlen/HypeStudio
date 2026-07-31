import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import SentimentFeed from './SentimentFeed.svelte';

describe('SentimentFeed', () => {
	it('shows empty copy when no sentiments', () => {
		render(SentimentFeed, { props: { sentiments: [] } });
		expect(screen.getByText('No chat insights yet this session.')).toBeVisible();
	});

	it('lists sentiment summaries and suggested actions', () => {
		render(SentimentFeed, {
			props: {
				sentiments: [
					{
						id: '1',
						time: '2m ago',
						sentiment: 'hyped',
						summary: 'Chat exploded after the clutch',
						suggestedAction: 'Thank chat for the clutch play.',
						topics: ['clutch', 'pog']
					}
				]
			}
		});

		expect(screen.getByText('Chat exploded after the clutch')).toBeVisible();
		expect(screen.getByText(/Thank chat for the clutch play\./)).toBeVisible();
		expect(screen.getByText('clutch')).toBeVisible();
	});

	it('omits Try line when suggestedAction is null', () => {
		render(SentimentFeed, {
			props: {
				sentiments: [
					{
						id: '2',
						time: '5m ago',
						sentiment: 'neutral',
						summary: 'Quiet stretch',
						suggestedAction: null,
						topics: ['calm']
					}
				]
			}
		});

		expect(screen.queryByText(/^Try:/)).not.toBeInTheDocument();
		expect(screen.getByText('Quiet stretch')).toBeVisible();
	});
});
