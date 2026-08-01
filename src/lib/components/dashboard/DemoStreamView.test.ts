import { render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import DemoStreamView from './DemoStreamView.svelte';
import { createDefaultConfig } from './studio-config';
import { resetConfig, studio } from './studio-store.svelte';

describe('DemoStreamView', () => {
	beforeEach(() => {
		vi.useFakeTimers();
		resetConfig();
		vi.advanceTimersByTime(2500);
		studio.config = createDefaultConfig();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('renders a mock stream with pet, compact state controls, and chat', () => {
		render(DemoStreamView);

		expect(screen.getByLabelText(/Mock stream stage/i)).toBeInTheDocument();
		expect(screen.getByText(/^DEMO$/i)).toBeInTheDocument();
		expect(screen.getByText(/Scripted chat · not Kick/i)).toBeInTheDocument();
		expect(screen.queryByText(/^LIVE$/i)).not.toBeInTheDocument();
		expect(screen.getByLabelText(/Hype pet/i)).toBeInTheDocument();
		expect(screen.getByRole('group', { name: /Demo hype state/i })).toBeInTheDocument();
		expect(screen.getByRole('heading', { name: /Demo chat/i })).toBeInTheDocument();
		expect(screen.queryByRole('heading', { name: /Unlocks at Hyped/i })).not.toBeInTheDocument();
		expect(screen.queryByText(/Exclusive drop/i)).not.toBeInTheDocument();
		expect(screen.queryByRole('heading', { name: /Audience sentiment/i })).not.toBeInTheDocument();
		expect(screen.queryByRole('region', { name: /Hype pulse metrics/i })).not.toBeInTheDocument();
		expect(screen.getByText(/just hopped in/i)).toBeInTheDocument();
	});

	it('flows chat lines in when a louder state is selected', async () => {
		const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
		render(DemoStreamView);

		await user.click(screen.getByRole('button', { name: /^Feral$/i }));
		expect(screen.getByLabelText(/Hype pet feral/i)).toBeInTheDocument();
		expect(screen.getByText(/EXCLUSIVE DROP FERAL-X9/i)).toBeInTheDocument();
		expect(
			screen.queryByRole('heading', { name: /Feral exclusive badge drop/i })
		).not.toBeInTheDocument();
		expect(screen.queryByText(/FERAL MODE/i)).not.toBeInTheDocument();

		await vi.advanceTimersByTimeAsync(2000);
		await waitFor(() => {
			expect(screen.getByText(/FERAL MODE/i)).toBeInTheDocument();
		});
		expect(screen.getByRole('button', { name: /^Feral$/i })).toHaveAttribute(
			'aria-pressed',
			'true'
		);
	});

	it('keeps demo chat looping after the first pass of lines', async () => {
		const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
		render(DemoStreamView);

		await user.click(screen.getByRole('button', { name: /^Active$/i }));
		await vi.advanceTimersByTimeAsync(20_000);

		const lines = screen.getAllByRole('listitem');
		// Active source has 5 lines; a looping window grows past one pass.
		expect(lines.length).toBeGreaterThan(5);
		expect(screen.getByText(/that play was clean/i)).toBeInTheDocument();
	});

	it('drives the shared preview score so the hype bar moves like Overview', async () => {
		const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
		render(DemoStreamView);

		await user.click(screen.getByRole('button', { name: /^Active$/i }));
		const first = studio.sessionScore;
		expect(studio.previewScrub).toBe(true);
		expect(screen.getByRole('meter', { name: /Hype level/i })).toBeInTheDocument();

		await vi.advanceTimersByTimeAsync(2_000);
		await waitFor(() => {
			expect(studio.sessionScore).not.toBe(first);
		});
	});
});
