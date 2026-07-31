import { render, screen } from '@testing-library/svelte';
import { beforeEach, describe, expect, it } from 'vitest';
import { createDefaultConfig } from './studio-config';
import { studio } from './studio-store.svelte';
import GlancePet from './GlancePet.svelte';

describe('GlancePet', () => {
	beforeEach(() => {
		studio.config = createDefaultConfig();
		studio.sessionScore = 90;
		studio.liveHypeState = 'hyped';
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
});
