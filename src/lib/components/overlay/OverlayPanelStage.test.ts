import { render, screen, waitFor } from '@testing-library/svelte';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { defaultOverlayPayload } from '$lib/overlay/session';
import type { OverlaySyncCallbacks, OverlaySyncOptions } from '$lib/overlay/overlay-sync';
import type { OverlayPanelId } from '$lib/overlay/panel';

vi.mock('$env/dynamic/public', () => ({
	env: { PUBLIC_SUPABASE_URL: 'http://localhost', PUBLIC_SUPABASE_ANON_KEY: 'test' }
}));

vi.mock('$lib/supabase-browser', () => ({
	supabaseBrowser: {}
}));

const startOverlaySync = vi.fn();

vi.mock('$lib/overlay/overlay-sync', () => ({
	startOverlaySync: (options: OverlaySyncOptions) => startOverlaySync(options)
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
		startOverlaySync.mockImplementation(() => ({ stop: vi.fn() }));
	});

	it.each([
		{
			panel: 'hype' as const,
			assert: () => {
				expect(screen.getByRole('heading', { name: 'Hype status' })).toBeInTheDocument();
				expect(screen.getByRole('heading', { level: 3, name: 'Hyped' })).toBeInTheDocument();
				expect(screen.getByText('72')).toBeInTheDocument();
			}
		},
		{
			panel: 'sentiment' as const,
			assert: () => {
				expect(screen.getByRole('heading', { name: /Audience sentiment/i })).toBeInTheDocument();
				expect(screen.getByText(/\/100/)).toBeInTheDocument();
			}
		},
		{
			panel: 'action' as const,
			assert: () => {
				expect(screen.getByRole('heading', { name: /wave is rolling/i })).toBeInTheDocument();
				expect(screen.getByText(/Spotlight the loudest chatter/i)).toBeInTheDocument();
				expect(screen.getByRole('list', { name: /suggested actions/i })).toBeInTheDocument();
			}
		},
		{
			panel: 'drop' as const,
			assert: () => {
				expect(screen.getByText(/Exclusive drop/i)).toBeInTheDocument();
				expect(screen.getByLabelText(/Drop code/i)).toBeInTheDocument();
			}
		}
	])(
		'renders the $panel OBS panel',
		({ panel, assert }: { panel: OverlayPanelId; assert: () => void }) => {
			const { container } = render(OverlayPanelStage, {
				props: { userId, panel, initial }
			});

			expect(container.querySelector(`[data-panel="${panel}"]`)).toBeTruthy();
			assert();
			expect(startOverlaySync).toHaveBeenCalledWith(
				expect.objectContaining({ userId, initial: expect.objectContaining({ score: 72 }) })
			);
		}
	);

	it('updates suggested action when overlay sync pushes a new hype state', async () => {
		let callbacks: OverlaySyncCallbacks | undefined;
		startOverlaySync.mockImplementation((options: OverlaySyncOptions) => {
			callbacks = options.callbacks;
			return { stop: vi.fn() };
		});

		render(OverlayPanelStage, { props: { userId, panel: 'action', initial } });
		expect(screen.getByText(/Spotlight the loudest chatter/i)).toBeInTheDocument();

		callbacks?.onUpdate('feral', 160);

		await waitFor(() => {
			expect(screen.getByRole('heading', { name: /peak spike/i })).toBeInTheDocument();
			expect(screen.getByText(/Clip the chaos/i)).toBeInTheDocument();
		});
	});

	it('updates hype score when overlay sync pushes', async () => {
		let callbacks: OverlaySyncCallbacks | undefined;
		startOverlaySync.mockImplementation((options: OverlaySyncOptions) => {
			callbacks = options.callbacks;
			return { stop: vi.fn() };
		});

		render(OverlayPanelStage, { props: { userId, panel: 'hype', initial } });
		expect(screen.getByText('72')).toBeInTheDocument();

		callbacks?.onUpdate('active', 28);

		await waitFor(() => {
			expect(screen.getByText('28')).toBeInTheDocument();
			expect(screen.getByRole('heading', { level: 3, name: 'Active' })).toBeInTheDocument();
		});
	});
});
