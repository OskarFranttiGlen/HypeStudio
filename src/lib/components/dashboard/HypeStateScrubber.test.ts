import { render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import HypeStateScrubber from './HypeStateScrubber.svelte';
import { createDefaultConfig, resolveHypeState } from './studio-config';
import {
	applyLiveHypeFromPoll,
	resetConfig,
	setHasLiveSession,
	studio
} from './studio-store.svelte';

describe('HypeStateScrubber', () => {
	beforeEach(() => {
		vi.useFakeTimers();
		resetConfig();
		vi.advanceTimersByTime(2500);
		studio.config = createDefaultConfig();
		setHasLiveSession(false);
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('renders as a sticky preview pill', () => {
		const { container } = render(HypeStateScrubber);
		expect(screen.getByRole('group', { name: /Preview hype state/i })).toBeInTheDocument();
		expect(container.querySelector('.hype-preview-dock')).toBeTruthy();
		expect(screen.queryByText(/Select a state to preview/i)).not.toBeInTheDocument();
	});

	it('wobbles the preview score inside the selected state band', async () => {
		const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
		render(HypeStateScrubber);

		await user.click(screen.getByRole('button', { name: /^Active$/i }));
		const first = studio.sessionScore;
		expect(resolveHypeState(first, studio.config.levels)).toBe('active');

		await vi.advanceTimersByTimeAsync(700);
		await waitFor(() => {
			expect(studio.sessionScore).not.toBe(first);
		});
		expect(resolveHypeState(studio.sessionScore, studio.config.levels)).toBe('active');
	});

	it('keeps scrubbed state when live poll tries to overwrite', async () => {
		const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
		render(HypeStateScrubber);

		await user.click(screen.getByRole('button', { name: /^Wildcard$/i }));
		const scrubbed = studio.sessionScore;
		applyLiveHypeFromPoll('idle', 0);
		expect(studio.sessionScore).toBe(scrubbed);
		expect(resolveHypeState(studio.sessionScore, studio.config.levels)).toBe('feral');
	});

	it('returns to live updates after Follow live', async () => {
		const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
		render(HypeStateScrubber);

		await user.click(screen.getByRole('button', { name: /^Hyped$/i }));
		await user.click(screen.getByRole('button', { name: /Follow live/i }));
		applyLiveHypeFromPoll('active', 20);
		expect(studio.sessionScore).toBe(20);
	});
});
