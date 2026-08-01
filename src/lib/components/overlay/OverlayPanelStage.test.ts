import { render, screen } from '@testing-library/svelte';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { defaultOverlayPayload } from '$lib/overlay/session';

vi.mock('$env/dynamic/public', () => ({
	env: { PUBLIC_SUPABASE_URL: 'http://localhost', PUBLIC_SUPABASE_ANON_KEY: 'test' }
}));

vi.mock('$lib/supabase-browser', () => ({
	supabaseBrowser: {}
}));

vi.mock('$lib/overlay/overlay-sync', () => ({
	startOverlaySync: vi.fn(() => ({ stop: vi.fn() }))
}));

import OverlayPanelStage from './OverlayPanelStage.svelte';

describe('OverlayPanelStage', () => {
	const userId = '00000000-0000-4000-8000-000000000001';
	const initial = {
		...defaultOverlayPayload(userId),
		state: 'hyped' as const,
		score: 72,
		live: true
	};

	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('renders the hype status panel for OBS', () => {
		render(OverlayPanelStage, { props: { userId, panel: 'hype', initial } });

		expect(screen.getByRole('heading', { name: 'Hype status' })).toBeInTheDocument();
		expect(screen.getByRole('heading', { level: 3, name: 'Hyped' })).toBeInTheDocument();
		expect(screen.getByText('72')).toBeInTheDocument();
	});

	it('renders suggested action and exclusive drop panels', () => {
		const { unmount } = render(OverlayPanelStage, {
			props: { userId, panel: 'action', initial }
		});
		expect(screen.getByRole('heading', { name: /loudest chatter/i })).toBeInTheDocument();
		unmount();

		render(OverlayPanelStage, { props: { userId, panel: 'drop', initial } });
		expect(screen.getByText(/Exclusive drop/i)).toBeInTheDocument();
		expect(screen.getByLabelText(/Drop code/i)).toBeInTheDocument();
	});
});
