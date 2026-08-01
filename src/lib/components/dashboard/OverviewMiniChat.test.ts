import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import OverviewMiniChat from './OverviewMiniChat.svelte';

describe('OverviewMiniChat', () => {
	it('renders a simulated chat feed for the current hype state', () => {
		render(OverviewMiniChat, { props: { hypeState: 'idle' } });

		expect(screen.getByRole('heading', { name: /Simulated chat/i })).toBeInTheDocument();
		expect(screen.getByText(/idle/i)).toBeInTheDocument();
		expect(screen.getByRole('list')).toBeInTheDocument();
	});
});
