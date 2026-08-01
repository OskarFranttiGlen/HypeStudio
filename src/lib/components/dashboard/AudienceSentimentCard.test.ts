import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import AudienceSentimentCard from './AudienceSentimentCard.svelte';

describe('AudienceSentimentCard', () => {
	it('renders hyped sentiment matching the simulated state', () => {
		render(AudienceSentimentCard, { props: { hypeState: 'hyped' } });

		expect(screen.getByRole('heading', { name: /Audience sentiment/i })).toBeInTheDocument();
		expect(screen.getByText('STEADY')).toBeInTheDocument();
		expect(screen.getByText('Very positive')).toBeInTheDocument();
		expect(screen.getByText('78/100')).toBeInTheDocument();
		expect(screen.getByText(/positive 126/i)).toBeInTheDocument();
	});

	it('updates copy when the simulated state is feral', () => {
		render(AudienceSentimentCard, { props: { hypeState: 'feral' } });

		expect(screen.getByText('SPIKING')).toBeInTheDocument();
		expect(screen.getByText('Off the charts')).toBeInTheDocument();
		expect(screen.getByText('94/100')).toBeInTheDocument();
	});
});
