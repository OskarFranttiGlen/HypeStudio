import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import HypePulseMetricsStrip from './HypePulseMetricsStrip.svelte';

describe('HypePulseMetricsStrip', () => {
	it('renders hyped pulse metrics with units', () => {
		render(HypePulseMetricsStrip, { props: { hypeState: 'hyped' } });

		expect(screen.getByRole('region', { name: /Hype pulse metrics/i })).toBeInTheDocument();
		expect(screen.getByText('Chat velocity')).toBeInTheDocument();
		expect(screen.getByText('14')).toBeInTheDocument();
		expect(screen.getByText('msg / 10s')).toBeInTheDocument();
		expect(screen.getByText('Reaction density')).toBeInTheDocument();
		expect(screen.getByText('1.0')).toBeInTheDocument();
		expect(screen.getByText('Gifted subs')).toBeInTheDocument();
		expect(screen.getByText('Raids')).toBeInTheDocument();
		expect(screen.queryByText(/New followers/i)).not.toBeInTheDocument();
	});

	it('updates values when the simulated state is feral', () => {
		render(HypePulseMetricsStrip, { props: { hypeState: 'feral' } });

		expect(screen.getByText('42')).toBeInTheDocument();
		expect(screen.getByText('3.2')).toBeInTheDocument();
		expect(screen.getByText('103')).toBeInTheDocument();
	});
});
