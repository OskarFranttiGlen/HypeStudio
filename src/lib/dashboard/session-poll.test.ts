import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	parseOverlayPollPayload,
	persistLastHype,
	readLastHype,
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

describe('last hype persistence', () => {
	it('round-trips the last polled sample through sessionStorage', () => {
		persistLastHype('user-1', { state: 'hyped', score: 90, sessionId: 's1' });
		expect(readLastHype('user-1')).toEqual({ state: 'hyped', score: 90, sessionId: 's1' });
		expect(readLastHype('other')).toBeNull();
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

	it('polls immediately and on interval, forwarding parsed payloads', async () => {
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

	it('forces an immediate poll when the tab becomes visible again', async () => {
		const fetchImpl = vi.fn(async () => new Response(JSON.stringify(okPayload), { status: 200 }));
		const onPayload = vi.fn();
		const poll = startDashboardSessionPoll({
			userId: 'u1',
			intervalMs: 5000,
			fetchImpl,
			onPayload
		});

		await vi.advanceTimersByTimeAsync(0);
		expect(fetchImpl).toHaveBeenCalledTimes(1);

		Object.defineProperty(document, 'visibilityState', {
			configurable: true,
			get: () => 'visible'
		});
		document.dispatchEvent(new Event('visibilitychange'));
		await vi.advanceTimersByTimeAsync(0);

		expect(fetchImpl).toHaveBeenCalledTimes(2);
		poll.stop();
	});
});
