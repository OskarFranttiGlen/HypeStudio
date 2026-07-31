import { render } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import type { HypeState } from '$lib/components/dashboard/studio-config';
import type { LiveHypeStore } from './live-hype';
import type { OverlayPollPayload } from './session-poll';
import DashboardSyncHarness from './test-harness/DashboardSyncHarness.svelte';

function makeStore(): LiveHypeStore {
	return { sessionScore: 0, sessionVibe: null, liveHypeState: null };
}

const HYPED: { state: HypeState; score: number; sessionId: string | null } = {
	state: 'hyped',
	score: 90,
	sessionId: 'session-2'
};

function setup(activeSessionId: string | null) {
	const store = makeStore();
	const refreshSessions = vi.fn();
	const realtime = vi.fn(() => ({ stop: vi.fn() }));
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
			shellReady: true,
			initialHypeState: null,
			store,
			refreshSessions,
			realtime,
			poll
		}
	});

	return {
		store,
		refreshSessions,
		realtime,
		poll,
		emitPoll: (payload: OverlayPollPayload) => pollCallback?.(payload)
	};
}

describe('startDashboardLiveSync', () => {
	it('starts realtime sync when a session is known', () => {
		const { realtime, poll } = setup('session-1');

		expect(realtime).toHaveBeenCalledTimes(1);
		expect(poll).toHaveBeenCalledTimes(1);
	});

	it('clears the store when no session is known, and applies polled hype', () => {
		const { store, realtime, emitPoll } = setup(null);

		expect(realtime).not.toHaveBeenCalled();
		expect(store.liveHypeState).toBeNull();

		emitPoll(HYPED);
		expect(store.sessionScore).toBe(90);
		expect(store.liveHypeState).toBe('hyped');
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
});
