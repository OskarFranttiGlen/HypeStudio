import { describe, expect, it } from 'vitest';
import {
	appendLiveTimelinePoint,
	sessionMinuteFromIso,
	type LiveTimelineState
} from './hype-timeline';

const SESSION_START = '2026-01-01T12:00:00.000Z';

describe('sessionMinuteFromIso', () => {
	it('maps elapsed time to session minute index', () => {
		expect(sessionMinuteFromIso('2026-01-01T12:05:30.000Z', SESSION_START)).toBe(6);
		expect(sessionMinuteFromIso('2026-01-01T11:59:00.000Z', SESSION_START)).toBe(0);
	});
});

describe('appendLiveTimelinePoint', () => {
	it('appends first sample immediately', () => {
		const result = appendLiveTimelinePoint(
			{ points: [], lastAppendedAtMs: null },
			{ score: 42, state: 'active' },
			SESSION_START,
			new Date('2026-01-01T12:01:00.000Z')
		);

		expect(result.points).toEqual([{ minute: 1, score: 42, state: 'active' }]);
		expect(result.lastAppendedAtMs).toBe(Date.parse('2026-01-01T12:01:00.000Z'));
	});

	it('throttles samples inside minIntervalMs', () => {
		const seeded = appendLiveTimelinePoint(
			{ points: [], lastAppendedAtMs: null },
			{ score: 10, state: 'active' },
			SESSION_START,
			new Date('2026-01-01T12:00:00.000Z')
		);

		const throttled = appendLiveTimelinePoint(
			seeded,
			{ score: 99, state: 'hyped' },
			SESSION_START,
			new Date('2026-01-01T12:00:05.000Z'),
			{ minIntervalMs: 10_000 }
		);

		expect(throttled.points).toEqual(seeded.points);
	});

	it('caps timeline length to maxPoints', () => {
		let state: LiveTimelineState = { points: [], lastAppendedAtMs: null };
		for (let i = 0; i < 130; i += 1) {
			state = appendLiveTimelinePoint(
				state,
				{ score: i, state: 'active' },
				SESSION_START,
				new Date(Date.parse(SESSION_START) + i * 15_000),
				{ minIntervalMs: 0, maxPoints: 120 }
			);
		}

		expect(state.points).toHaveLength(120);
		expect(state.points[0]?.score).toBe(10);
		expect(state.points.at(-1)?.score).toBe(129);
	});
});
