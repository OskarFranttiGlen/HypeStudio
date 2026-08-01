import { render, screen, waitFor } from '@testing-library/svelte';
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

	it('renders the 8-bit hype bar under the pet when enabled', () => {
		studio.config.overlay.hypeBar = true;
		render(GlancePet);

		expect(screen.getByLabelText(/Overlay pet/i)).toBeInTheDocument();
		expect(screen.getByRole('meter', { name: 'Hype level' })).toBeInTheDocument();
		expect(screen.getByText('HYPED')).toBeVisible();
	});

	it('hides the hype bar when the studio setting is off', () => {
		studio.config.overlay.hypeBar = false;
		render(GlancePet);

		expect(screen.queryByRole('meter', { name: 'Hype level' })).not.toBeInTheDocument();
	});

	it('swaps the pet sprite when preview scrub changes state', () => {
		studio.config.overlay.hypeBar = false;
		render(GlancePet);
		expect(screen.getByLabelText(/Overlay pet Hyped/i)).toBeInTheDocument();
		expect(screen.getByAltText(/Hyped pet animation/i)).toHaveAttribute('src', '/pets/hyped.webp');

		beginPreviewScrub();
		setSessionScore(studio.config.levels.feral.minScore);

		return waitFor(() => {
			expect(screen.getByLabelText(/Overlay pet Wildcard/i)).toBeInTheDocument();
			expect(screen.getByAltText(/Wildcard pet animation/i)).toHaveAttribute(
				'src',
				'/pets/feral.webp'
			);
		});
	});
});
