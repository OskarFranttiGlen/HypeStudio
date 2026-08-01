import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import SuggestedActionCard from './SuggestedActionCard.svelte';

describe('SuggestedActionCard', () => {
	it('shows the idle suggested action', () => {
		render(SuggestedActionCard, { props: { hypeState: 'idle' } });

		expect(screen.getByText(/Suggested action/i)).toBeInTheDocument();
		expect(screen.getByRole('heading', { name: /first-time chatter/i })).toBeInTheDocument();
		expect(screen.getByText(/Quiet room/i)).toBeInTheDocument();
	});

	it('updates copy when hype state is feral', () => {
		render(SuggestedActionCard, { props: { hypeState: 'feral' } });

		expect(screen.getByRole('heading', { name: /Clip the chaos/i })).toBeInTheDocument();
		expect(screen.getByText(/Peak spike/i)).toBeInTheDocument();
	});

	it('shows debate coaching when Active', () => {
		render(SuggestedActionCard, { props: { hypeState: 'active' } });

		expect(screen.getByRole('heading', { name: /debate in chat/i })).toBeInTheDocument();
	});
});
