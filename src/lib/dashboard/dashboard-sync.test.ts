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
			store,
			refreshSessions,
			poll
		}
	});

	return {
		store,
		refreshSessions,
		poll,
		emitPoll: (payload: OverlayPollPayload) => pollCallback?.(payload)
	};
}

describe('startDashboardLiveSync', () => {
	it('starts a 5s overlay poll for demo sync (no Realtime)', () => {
		const { poll } = setup('session-1');
		expect(poll).toHaveBeenCalledTimes(1);
	});

	it('applies polled hype into the studio store', () => {
		const { store, emitPoll } = setup(null);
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
