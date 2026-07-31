import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';
import type { ChatSentiment, HypeState } from '$lib/components/dashboard/studio-config';
import {
	applyHypePayload,
	clearLiveHype,
	clearLiveHypeSession,
	parseInitialHypeState,
	shouldSeedHypeFromInitial,
	startDashboardHypeSync,
	subscribeDashboardHypeStates,
	type LiveHypeStore
} from './live-hype';

type OverlaySubscribe = (
	supabase: SupabaseClient,
	options: {
		sessionId: string;
		onUpdate: (state: HypeState, score: number) => void;
		onConnectionChange?: (connected: boolean) => void;
	}
) => { stop: () => void };

const { subscribeOverlayHypeStates } = vi.hoisted(() => ({
	subscribeOverlayHypeStates: vi.fn<OverlaySubscribe>(() => ({ stop: vi.fn() }))
}));

vi.mock('$lib/overlay/realtime', () => ({
	subscribeOverlayHypeStates,
	parseHypeStateChange: (row: unknown) => {
		if (!row || typeof row !== 'object') return null;
		const record = row as Record<string, unknown>;
		if (record.state === 'bogus') return null;
		const score = Number(record.score);
		if (!Number.isFinite(score)) return null;
		return { state: record.state, score };
	}
}));

function createStore(overrides: Partial<LiveHypeStore> = {}): LiveHypeStore {
	return {
		sessionScore: 142,
		sessionVibe: 'hyped' as ChatSentiment,
		liveHypeState: null,
		...overrides
	};
}

describe('live hype helpers', () => {
	it('applyHypePayload updates score and clears vibe for DB-driven state', () => {
		const store = createStore();
		applyHypePayload(store, { score: 88, state: 'active' });
		expect(store.sessionScore).toBe(88);
		expect(store.liveHypeState).toBe('active');
		expect(store.sessionVibe).toBeNull();
	});

	it('applyHypePayload clamps negative scores to zero', () => {
		const store = createStore();
		applyHypePayload(store, { score: -12, state: 'idle' });
		expect(store.sessionScore).toBe(0);
	});

	it('clearLiveHype removes authoritative live state', () => {
		const store = createStore({ liveHypeState: 'feral' });
		clearLiveHype(store);
		expect(store.liveHypeState).toBeNull();
	});

	it('parseInitialHypeState accepts SSR hype_states rows', () => {
		expect(parseInitialHypeState({ state: 'hyped', score: 120 })).toEqual({
			state: 'hyped',
			score: 120
		});
		expect(parseInitialHypeState(null)).toBeNull();
		expect(parseInitialHypeState({ state: 'bogus', score: 1 })).toBeNull();
	});

	it('clearLiveHypeSession resets score and state', () => {
		const store = createStore({ sessionScore: 88, liveHypeState: 'hyped', sessionVibe: 'hyped' });
		clearLiveHypeSession(store);
		expect(store.sessionScore).toBe(0);
		expect(store.liveHypeState).toBeNull();
		expect(store.sessionVibe).toBeNull();
	});

	it('only seeds from SSR when the store has no live hype yet', () => {
		expect(shouldSeedHypeFromInitial(createStore({ liveHypeState: null, sessionScore: 0 }))).toBe(
			true
		);
		expect(
			shouldSeedHypeFromInitial(createStore({ liveHypeState: 'hyped', sessionScore: 90 }))
		).toBe(false);
		expect(shouldSeedHypeFromInitial(createStore({ liveHypeState: null, sessionScore: 40 }))).toBe(
			false
		);
	});

	it('startDashboardHypeSync does not overwrite a fresher polled live state', () => {
		const store = createStore({ liveHypeState: 'feral', sessionScore: 220 });
		startDashboardHypeSync({
			supabase: {} as SupabaseClient,
			sessionId: 'sess-1',
			initial: { state: 'idle', score: 0 },
			store
		});
		expect(store.liveHypeState).toBe('feral');
		expect(store.sessionScore).toBe(220);
	});

	it('subscribeDashboardHypeStates mirrors overlay postgres_changes filter', () => {
		subscribeOverlayHypeStates.mockClear();
		const onUpdate = vi.fn();
		const supabase = {} as SupabaseClient;

		subscribeDashboardHypeStates(supabase, {
			sessionId: 'sess-abc',
			onUpdate
		});

		expect(subscribeOverlayHypeStates).toHaveBeenCalledWith(
			supabase,
			expect.objectContaining({ sessionId: 'sess-abc' })
		);

		const overlayOptions = subscribeOverlayHypeStates.mock.calls[0]?.[1];
		if (!overlayOptions) throw new Error('expected overlay subscription options');
		overlayOptions.onUpdate('hyped', 42);
		expect(onUpdate).toHaveBeenCalledWith({ state: 'hyped', score: 42 });
	});
});
