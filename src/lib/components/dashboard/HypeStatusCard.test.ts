import { render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import HypeStatusCard from './HypeStatusCard.svelte';
import { createDefaultConfig } from './studio-config';
import {
	applyLiveHypeFromPoll,
	setHasLiveSession,
	setSessionScore,
	studio
} from './studio-store.svelte';

describe('HypeStatusCard', () => {
	beforeEach(() => {
		studio.config = createDefaultConfig();
		studio.previewScrub = false;
		studio.liveHypeState = null;
		setHasLiveSession(false);
		setSessionScore(0);
	});

	it('hides the score slider until a state toggle is selected', () => {
		render(HypeStatusCard);
		expect(screen.getByRole('button', { name: /^Feral$/i })).toBeInTheDocument();
		expect(screen.queryByRole('slider', { name: /Preview hype score/i })).not.toBeInTheDocument();
	});

	it('shows a slider and jumps score when a state toggle is selected', async () => {
		const user = userEvent.setup();
		render(HypeStatusCard);

		await user.click(screen.getByRole('button', { name: /^Feral$/i }));
		expect(screen.getByRole('button', { name: /^Feral$/i })).toHaveAttribute(
			'aria-pressed',
			'true'
		);
		const slider = screen.getByRole('slider', { name: /Preview hype score/i });
		expect(slider).toBeInTheDocument();
		expect(studio.sessionScore).toBe(studio.config.levels.feral.minScore);
		expect(slider).toHaveValue(String(studio.config.levels.feral.minScore));
		expect(screen.getByRole('heading', { level: 3, name: 'Feral' })).toBeInTheDocument();
	});

	it('keeps the scrubbed pet state when the live poll tries to overwrite', async () => {
		const user = userEvent.setup();
		render(HypeStatusCard);

		await user.click(screen.getByRole('button', { name: /^Feral$/i }));
		applyLiveHypeFromPoll('idle', 0);

		expect(studio.sessionScore).toBe(studio.config.levels.feral.minScore);
		expect(screen.getByRole('heading', { level: 3, name: 'Feral' })).toBeInTheDocument();
	});

	it('returns to live updates after Follow live', async () => {
		const user = userEvent.setup();
		render(HypeStatusCard);

		await user.click(screen.getByRole('button', { name: /^Hyped$/i }));
		await user.click(screen.getByRole('button', { name: /Follow live/i }));
		applyLiveHypeFromPoll('active', 20);

		await waitFor(() => {
			expect(studio.sessionScore).toBe(20);
			expect(screen.getByRole('heading', { level: 3, name: 'Active' })).toBeInTheDocument();
		});
	});
});
