import { render, screen, waitFor } from '@testing-library/svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import HypeStatusCard from '$lib/components/dashboard/HypeStatusCard.svelte';
import { createDefaultConfig } from '$lib/components/dashboard/studio-config';
import { applyLiveHypeFromPoll, studio } from '$lib/components/dashboard/studio-store.svelte';
import DashboardSyncHarness from './test-harness/DashboardSyncHarness.svelte';
import type { OverlayPollPayload } from './session-poll';

function resetStudio(): void {
	studio.config = createDefaultConfig();
	studio.sessionScore = 0;
	studio.sessionVibe = null;
	studio.liveHypeState = null;
}

describe('dashboard poll → UI reactivity', () => {
	afterEach(() => {
		resetStudio();
	});

	it('applyLiveHypeFromPoll on studio updates HypeStatusCard', async () => {
		render(HypeStatusCard);
		expect(screen.getByText('0')).toBeInTheDocument();

		applyLiveHypeFromPoll('active', 20);

		await waitFor(() => {
			expect(screen.getByText('20')).toBeInTheDocument();
			expect(screen.getByRole('heading', { level: 3, name: 'Active' })).toBeInTheDocument();
		});
	});

	it('poll callback through sync harness updates studio-backed UI', async () => {
		const handlers: { onPayload?: (payload: OverlayPollPayload) => void } = {};
		const poll = vi.fn((opts: { onPayload: (payload: OverlayPollPayload) => void }) => {
			handlers.onPayload = opts.onPayload;
			return { stop: vi.fn() };
		});

		render(DashboardSyncHarness, {
			props: {
				authBypass: false,
				overlayUserId: 'user-1',
				activeSessionId: 'session-1',
				refreshSessions: vi.fn(),
				poll
			}
		});
		render(HypeStatusCard);

		expect(screen.getByText('0')).toBeInTheDocument();
		expect(handlers.onPayload).toBeDefined();
		handlers.onPayload!({ state: 'active', score: 20, sessionId: 'session-1' });

		await waitFor(() => {
			expect(studio.sessionScore).toBe(20);
			expect(studio.liveHypeState).toBe('active');
			expect(screen.getByText('20')).toBeInTheDocument();
		});
	});
});
