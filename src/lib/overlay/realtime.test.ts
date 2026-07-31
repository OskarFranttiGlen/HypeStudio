import { describe, expect, it } from 'vitest';
import {
	getReconnectDelayMs,
	OVERLAY_RECONNECT_DELAYS_MS,
	parseHypeStateChange,
	shouldPollFallback
} from './realtime';

describe('overlay realtime', () => {
	it('parses valid hype_states postgres_changes payload', () => {
		expect(
			parseHypeStateChange({
				state: 'hyped',
				score: 42,
				updated_at: '2026-01-01T00:00:00.000Z'
			})
		).toEqual({
			state: 'hyped',
			score: 42,
			updatedAtMs: Date.parse('2026-01-01T00:00:00.000Z'),
			simulatedUntil: null
		});
	});

	it('coerces numeric score strings', () => {
		expect(parseHypeStateChange({ state: 'active', score: '12.5' })).toEqual({
			state: 'active',
			score: 12.5,
			updatedAtMs: null,
			simulatedUntil: null
		});
	});

	it('rejects invalid hype state rows', () => {
		expect(parseHypeStateChange(null)).toBeNull();
		expect(parseHypeStateChange({ state: 'bogus', score: 1 })).toBeNull();
		expect(parseHypeStateChange({ state: 'idle' })).toBeNull();
	});

	it('uses exponential backoff capped at 5s', () => {
		expect(OVERLAY_RECONNECT_DELAYS_MS).toEqual([250, 500, 1000, 2000, 5000]);
		expect(getReconnectDelayMs(0)).toBe(250);
		expect(getReconnectDelayMs(1)).toBe(500);
		expect(getReconnectDelayMs(4)).toBe(5000);
		expect(getReconnectDelayMs(99)).toBe(5000);
	});

	it('polls when disconnected or awaiting session', () => {
		expect(shouldPollFallback(true, 'sess-1')).toBe(false);
		expect(shouldPollFallback(false, 'sess-1')).toBe(true);
		expect(shouldPollFallback(true, null)).toBe(true);
	});
});
