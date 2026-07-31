import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import SentimentFeed from './SentimentFeed.svelte';

describe('SentimentFeed', () => {
	it('shows empty copy when no sentiments', () => {
		render(SentimentFeed, { props: { sentiments: [] } });
		expect(screen.getByText('No chat insights yet this session.')).toBeVisible();
	});

	it('lists sentiment summaries', () => {
		render(SentimentFeed, {
			props: {
				sentiments: [
					{
						id: '1',
						time: '2m ago',
						sentiment: 'hyped',
						summary: 'Chat exploded after the clutch',
						topics: ['clutch', 'pog']
					}
				]
			}
		});

		expect(screen.getByText('Chat exploded after the clutch')).toBeVisible();
		expect(screen.getByText('clutch')).toBeVisible();
	});
});
