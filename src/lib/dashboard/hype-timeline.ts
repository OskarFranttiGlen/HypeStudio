import type { TimelinePoint } from '$lib/components/dashboard/mock-data';
import type { HypeState } from '$lib/components/dashboard/studio-config';

export const DEFAULT_LIVE_TIMELINE_MIN_INTERVAL_MS = 10_000;
export const DEFAULT_LIVE_TIMELINE_MAX_POINTS = 120;

export interface LiveTimelineState {
	points: TimelinePoint[];
	lastAppendedAtMs: number | null;
}

export interface LiveTimelineSample {
	score: number;
	state: HypeState;
}

export interface AppendLiveTimelineOptions {
	minIntervalMs?: number;
	maxPoints?: number;
}

export function sessionMinuteFromIso(iso: string, sessionStartedAt: string): number {
	const startMs = Date.parse(sessionStartedAt);
	return Math.max(0, Math.round((Date.parse(iso) - startMs) / 60_000));
}

/** Append a throttled live sample for dashboard line graph updates. */
export function appendLiveTimelinePoint(
	state: LiveTimelineState,
	sample: LiveTimelineSample,
	sessionStartedAt: string,
	now: Date,
	options: AppendLiveTimelineOptions = {}
): LiveTimelineState {
	const minIntervalMs = options.minIntervalMs ?? DEFAULT_LIVE_TIMELINE_MIN_INTERVAL_MS;
	const maxPoints = options.maxPoints ?? DEFAULT_LIVE_TIMELINE_MAX_POINTS;
	const nowMs = now.getTime();

	if (state.lastAppendedAtMs !== null && nowMs - state.lastAppendedAtMs < minIntervalMs) {
		return state;
	}

	const point: TimelinePoint = {
		minute: sessionMinuteFromIso(now.toISOString(), sessionStartedAt),
		score: Math.round(Math.max(0, sample.score)),
		state: sample.state
	};

	const points = [...state.points, point];
	const trimmed = points.length > maxPoints ? points.slice(points.length - maxPoints) : points;

	return { points: trimmed, lastAppendedAtMs: nowMs };
}
