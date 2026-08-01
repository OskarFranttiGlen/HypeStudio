import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import OverviewMiniChat from './OverviewMiniChat.svelte';

describe('OverviewMiniChat', () => {
	it('renders a simulated chat feed for the current hype state', () => {
		render(OverviewMiniChat, { props: { hypeState: 'idle' } });

		expect(screen.getByRole('heading', { name: /Simulated chat/i })).toBeInTheDocument();
		expect(screen.getByText(/idle/i)).toBeInTheDocument();
		expect(screen.getByRole('list')).toBeInTheDocument();
		// Full window on first paint — avoids the chat card growing as lines drip in.
		expect(screen.getAllByRole('listitem')).toHaveLength(6);
	});

	it('injects exclusive drop lines when hype unlocks Hyped', () => {
		render(OverviewMiniChat, { props: { hypeState: 'hyped' } });

		expect(screen.getByText(/EXCLUSIVE DROP/i)).toBeInTheDocument();
		expect(screen.getByText(/HYPE-PIP-7K/i)).toBeInTheDocument();
	});
});
