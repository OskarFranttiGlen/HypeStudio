import { render, screen } from '@testing-library/svelte';
import { beforeEach, describe, expect, it } from 'vitest';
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
});
