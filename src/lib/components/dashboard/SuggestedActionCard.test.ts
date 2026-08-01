import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import SuggestedActionCard from './SuggestedActionCard.svelte';

describe('SuggestedActionCard', () => {
	it('shows idle insight and icon action rows', () => {
		render(SuggestedActionCard, { props: { hypeState: 'idle' } });

		expect(screen.getByText(/Suggested action/i)).toBeInTheDocument();
		expect(screen.getByRole('heading', { name: /quiet|first-time|new/i })).toBeInTheDocument();
		expect(screen.getByRole('list', { name: /suggested actions/i })).toBeInTheDocument();
		expect(screen.getByText('Welcome a first-time chatter')).toBeInTheDocument();
		expect(screen.getByText(/Greet them by name/i)).toBeInTheDocument();
		expect(screen.getAllByRole('listitem')).toHaveLength(3);
	});

	it('updates copy when hype state is feral', () => {
		render(SuggestedActionCard, { props: { hypeState: 'feral' } });

		expect(screen.getByRole('heading', { name: /peak|clip|spike/i })).toBeInTheDocument();
		expect(screen.getByText(/Clip the chaos/i)).toBeInTheDocument();
	});

	it('shows debate coaching when Active', () => {
		render(SuggestedActionCard, { props: { hypeState: 'active' } });

		expect(screen.getByText(/debate in chat/i)).toBeInTheDocument();
	});
});
