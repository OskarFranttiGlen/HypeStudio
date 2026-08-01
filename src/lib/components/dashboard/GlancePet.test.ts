import { render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { createDefaultConfig } from './studio-config';
import { beginPreviewScrub, setSessionScore, studio } from './studio-store.svelte';
import GlancePet from './GlancePet.svelte';

describe('GlancePet', () => {
	beforeEach(() => {
		studio.config = createDefaultConfig();
		studio.sessionScore = 90;
		studio.liveHypeState = 'hyped';
		studio.previewScrub = false;
		studio.sessionVibe = null;
	});

	it('starts as a who’s-that mystery and keeps the card when hidden', () => {
		render(GlancePet);

		expect(screen.getByLabelText(/Who’s that pet/i)).toBeInTheDocument();
		expect(screen.getByRole('button', { name: /Reveal pet/i })).toBeInTheDocument();
		expect(screen.getByText('???')).toBeVisible();
		expect(screen.queryByRole('img', { name: /pet animation/i })).not.toBeInTheDocument();
	});

	it('pops the pet in when the mystery is clicked, and can hide again', async () => {
		const user = userEvent.setup();
		studio.config.petName = 'Pip';
		studio.config.overlay.hypeBar = true;
		render(GlancePet);

		await user.click(screen.getByRole('button', { name: /Reveal pet/i }));
		expect(screen.getByText('Pip')).toBeVisible();
		expect(screen.getByLabelText(/Overlay pet/i)).toBeInTheDocument();
		expect(screen.getByRole('img', { name: /pet animation/i })).toBeVisible();
		expect(screen.getByRole('meter', { name: 'Hype level' })).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: /Hide pet/i }));
		expect(screen.getByRole('button', { name: /Reveal pet/i })).toBeInTheDocument();
		expect(screen.getByLabelText(/Who’s that pet/i)).toBeInTheDocument();
		expect(screen.queryByRole('img', { name: /pet animation/i })).not.toBeInTheDocument();
	});

	it('swaps the pet sprite when preview scrub changes state after reveal', async () => {
		const user = userEvent.setup();
		studio.config.overlay.hypeBar = false;
		render(GlancePet);
		await user.click(screen.getByRole('button', { name: /Reveal pet/i }));

		expect(screen.getByLabelText(/Overlay pet Hyped exclusive drop/i)).toBeInTheDocument();
		expect(screen.getByAltText(/Hyped pet animation/i)).toHaveAttribute('src', '/pets/hyped.webp');

		beginPreviewScrub();
		setSessionScore(studio.config.levels.feral.minScore);

		return waitFor(() => {
			expect(screen.getByLabelText(/Overlay pet Feral exclusive drop/i)).toBeInTheDocument();
			expect(screen.getByAltText(/Feral pet animation/i)).toHaveAttribute(
				'src',
				'/pets/feral.webp'
			);
		});
	});

	it('reveals Pip and marks exclusive-drop live when hype unlocks Hyped', async () => {
		studio.liveHypeState = 'idle';
		studio.sessionScore = 0;
		studio.config.overlay.hypeBar = false;
		render(GlancePet);

		expect(screen.getByLabelText(/Who’s that pet/i)).toBeInTheDocument();

		studio.liveHypeState = 'hyped';
		studio.sessionScore = 90;

		await waitFor(() => {
			expect(screen.getByLabelText(/Overlay pet Hyped exclusive drop/i)).toBeInTheDocument();
			expect(screen.getByAltText(/Hyped pet animation/i)).toHaveAttribute(
				'src',
				'/pets/hyped.webp'
			);
		});
		expect(screen.getByLabelText(/Overlay pet Hyped exclusive drop/i)).toHaveAttribute(
			'data-drop-live',
			'true'
		);
	});
});
