import { render, screen } from '@testing-library/svelte';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import HypeStatusCard from './HypeStatusCard.svelte';
import { createDefaultConfig } from './studio-config';
import { setHasLiveSession, setSessionScore, studio } from './studio-store.svelte';

describe('HypeStatusCard', () => {
	beforeEach(() => {
		studio.config = createDefaultConfig();
		studio.previewScrub = false;
		studio.liveHypeState = null;
		setHasLiveSession(false);
		setSessionScore(0);
	});

	it('shows hype status without in-card state toggles', () => {
		render(HypeStatusCard);
		expect(screen.getByRole('heading', { name: 'Hype status' })).toBeInTheDocument();
		expect(screen.getByRole('heading', { level: 3, name: 'Idle' })).toBeInTheDocument();
		expect(screen.queryByRole('group', { name: /Preview hype state/i })).not.toBeInTheDocument();
		expect(screen.queryByRole('slider', { name: /Preview hype score/i })).not.toBeInTheDocument();
	});

	it('shows a thin activity sparkline graph with a time axis', () => {
		render(HypeStatusCard);
		const graph = screen.getByRole('img', { name: /Activity over time/i });
		expect(graph).toBeVisible();
		expect(graph.querySelector('.activity-spark__axis')).not.toBeNull();
		expect(graph.textContent ?? '').toMatch(/now/i);
	});

	it('updates sparkline samples when score changes', async () => {
		render(HypeStatusCard);
		const graph = screen.getByRole('img', { name: /Activity over time/i });
		const before = graph.querySelector('.activity-spark__line')?.getAttribute('d') ?? '';
		setSessionScore(80);
		await vi.waitFor(() => {
			const after = graph.querySelector('.activity-spark__line')?.getAttribute('d') ?? '';
			expect(after).not.toBe(before);
		});
	});

	it('renders from explicit OBS panel props without the studio store score', () => {
		render(HypeStatusCard, {
			props: {
				score: 72,
				hypeState: 'hyped',
				levels: createDefaultConfig().levels
			}
		});

		expect(screen.getByRole('heading', { level: 3, name: 'Hyped' })).toBeInTheDocument();
		expect(screen.getByText('72')).toBeInTheDocument();
	});
});
