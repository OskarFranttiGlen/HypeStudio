import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	parseOverlayPollPayload,
	sessionMismatch,
	startDashboardSessionPoll
} from './session-poll';

describe('parseOverlayPollPayload', () => {
	it('extracts state, score, and sessionId from overlay payload', () => {
		expect(
			parseOverlayPollPayload({
				userId: 'u1',
				state: 'hyped',
				score: 120,
				live: true,
				sessionId: 'session-1'
			})
		).toEqual({ state: 'hyped', score: 120, sessionId: 'session-1' });
	});

	it('returns null sessionId when offline or missing', () => {
		expect(
			parseOverlayPollPayload({ userId: 'u1', state: 'idle', score: 0, live: false })?.sessionId
		).toBeNull();
	});

	it('rejects invalid payloads', () => {
		expect(parseOverlayPollPayload(null)).toBeNull();
		expect(parseOverlayPollPayload({ state: 'nope', score: 1 })).toBeNull();
		expect(parseOverlayPollPayload({ state: 'hyped', score: 'x' })).toBeNull();
	});
});

describe('sessionMismatch', () => {
	it('detects session appearing, changing, and ending', () => {
		expect(sessionMismatch(null, 's1')).toBe(true);
		expect(sessionMismatch('s0', 's1')).toBe(true);
		expect(sessionMismatch('s1', null)).toBe(true);
		expect(sessionMismatch('s1', 's1')).toBe(false);
		expect(sessionMismatch(null, null)).toBe(false);
	});
});

describe('startDashboardSessionPoll', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});
	afterEach(() => {
		vi.useRealTimers();
	});

	const okPayload = {
		userId: 'u1',
		state: 'feral',
		score: 220,
		live: true,
		sessionId: 'session-9'
	};

	it('polls immediately and every 5s', async () => {
		const fetchImpl = vi.fn(async () => new Response(JSON.stringify(okPayload), { status: 200 }));
		const onPayload = vi.fn();
		const poll = startDashboardSessionPoll({
			userId: 'u1',
			intervalMs: 5000,
			fetchImpl,
			onPayload
		});

		await vi.advanceTimersByTimeAsync(0);
		expect(onPayload).toHaveBeenCalledTimes(1);
		expect(onPayload).toHaveBeenLastCalledWith({
			state: 'feral',
			score: 220,
			sessionId: 'session-9'
		});

		await vi.advanceTimersByTimeAsync(5000);
		expect(onPayload).toHaveBeenCalledTimes(2);

		poll.stop();
		await vi.advanceTimersByTimeAsync(15000);
		expect(onPayload).toHaveBeenCalledTimes(2);
	});

	it('ignores failed responses and keeps polling', async () => {
		let calls = 0;
		const fetchImpl = vi.fn(async () => {
			calls += 1;
			if (calls === 1) return new Response('boom', { status: 500 });
			return new Response(JSON.stringify(okPayload), { status: 200 });
		});
		const onPayload = vi.fn();
		const poll = startDashboardSessionPoll({
			userId: 'u1',
			intervalMs: 5000,
			fetchImpl,
			onPayload
		});

		await vi.advanceTimersByTimeAsync(0);
		expect(onPayload).not.toHaveBeenCalled();

		await vi.advanceTimersByTimeAsync(5000);
		expect(onPayload).toHaveBeenCalledTimes(1);
		poll.stop();
	});

	it('forces a poll when the tab becomes visible again', async () => {
		const fetchImpl = vi.fn(async () => new Response(JSON.stringify(okPayload), { status: 200 }));
		const onPayload = vi.fn();
		let visibilityState: DocumentVisibilityState = 'visible';
		const doc = {
			visibilityState,
			addEventListener: vi.fn((event: string, handler: () => void) => {
				if (event === 'visibilitychange') {
					(doc as Document & { _onVisible?: () => void })._onVisible = handler;
				}
			}),
			removeEventListener: vi.fn()
		} as unknown as Document;

		Object.defineProperty(doc, 'visibilityState', {
			get: () => visibilityState
		});

		const poll = startDashboardSessionPoll({
			userId: 'u1',
			intervalMs: 5000,
			fetchImpl,
			onPayload,
			documentRef: doc,
			windowRef: null
		});

		await vi.advanceTimersByTimeAsync(0);
		expect(onPayload).toHaveBeenCalledTimes(1);

		visibilityState = 'hidden';
		(doc as Document & { _onVisible?: () => void })._onVisible?.();
		await vi.advanceTimersByTimeAsync(0);
		expect(onPayload).toHaveBeenCalledTimes(1);

		visibilityState = 'visible';
		(doc as Document & { _onVisible?: () => void })._onVisible?.();
		await vi.advanceTimersByTimeAsync(0);
		expect(onPayload).toHaveBeenCalledTimes(2);

		poll.stop();
	});
});
