import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import SuggestedActionCard from './SuggestedActionCard.svelte';

describe('SuggestedActionCard', () => {
	it('shows the idle suggested action', () => {
		render(SuggestedActionCard, { props: { hypeState: 'idle' } });

		expect(screen.getByText(/Suggested action/i)).toBeInTheDocument();
		expect(screen.getByRole('heading', { name: /Drop a chat prompt/i })).toBeInTheDocument();
		expect(screen.getByText(/Room is quiet/i)).toBeInTheDocument();
	});

	it('updates copy when hype state is feral', () => {
		render(SuggestedActionCard, { props: { hypeState: 'feral' } });

		expect(screen.getByRole('heading', { name: /Clip it/i })).toBeInTheDocument();
		expect(screen.getByText(/Peak moment/i)).toBeInTheDocument();
	});
});
