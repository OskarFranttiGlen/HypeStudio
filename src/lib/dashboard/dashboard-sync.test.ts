import { render } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import { applyLiveHypeFromPoll, studio } from '$lib/components/dashboard/studio-store.svelte';
import type { OverlayPollPayload } from './session-poll';
import DashboardSyncHarness from './test-harness/DashboardSyncHarness.svelte';

const HYPED: OverlayPollPayload = {
	state: 'hyped',
	score: 90,
	sessionId: 'session-2'
};

function setup(activeSessionId: string | null) {
	const refreshSessions = vi.fn();
	let pollCallback: ((payload: OverlayPollPayload) => void) | null = null;
	const poll = vi.fn((opts: { onPayload: (payload: OverlayPollPayload) => void }) => {
		pollCallback = opts.onPayload;
		return { stop: vi.fn() };
	});

	render(DashboardSyncHarness, {
		props: {
			authBypass: false,
			overlayUserId: 'user-1',
			activeSessionId,
			refreshSessions,
			poll
		}
	});

	return {
		refreshSessions,
		poll,
		emitPoll: (payload: OverlayPollPayload) => pollCallback?.(payload)
	};
}

describe('wireDashboardLivePoll', () => {
	it('starts a 5s overlay poll for demo sync (no Realtime)', () => {
		const { poll } = setup('session-1');
		expect(poll).toHaveBeenCalledTimes(1);
	});

	it('applies polled hype into the studio store', () => {
		studio.sessionScore = 0;
		studio.liveHypeState = null;
		const { emitPoll } = setup(null);
		emitPoll(HYPED);
		expect(studio.sessionScore).toBe(90);
		expect(studio.liveHypeState).toBe('hyped');
	});

	it('refreshes SSR data once when the poll discovers a different session', () => {
		const { refreshSessions, emitPoll } = setup(null);
		emitPoll(HYPED);
		emitPoll({ ...HYPED, score: 95 });
		expect(refreshSessions).toHaveBeenCalledTimes(1);
	});

	it('refreshes when the session ends', () => {
		const { refreshSessions, emitPoll } = setup('session-1');
		emitPoll({ state: 'idle', score: 0, sessionId: null });
		expect(refreshSessions).toHaveBeenCalledTimes(1);
	});

	it('skips poll wiring when auth bypass is enabled', () => {
		const poll = vi.fn(() => ({ stop: vi.fn() }));
		render(DashboardSyncHarness, {
			props: {
				authBypass: true,
				overlayUserId: 'user-1',
				activeSessionId: null,
				refreshSessions: vi.fn(),
				poll
			}
		});
		expect(poll).not.toHaveBeenCalled();
	});
});

describe('applyLiveHypeFromPoll', () => {
	it('sets authoritative live state on the studio store', () => {
		studio.sessionScore = 0;
		studio.liveHypeState = null;
		studio.sessionVibe = 'hyped';
		applyLiveHypeFromPoll('active', 20);
		expect(studio.sessionScore).toBe(20);
		expect(studio.liveHypeState).toBe('active');
		expect(studio.sessionVibe).toBeNull();
	});
});
