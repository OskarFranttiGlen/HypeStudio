import { HYPE_STATE_CHART_COLORS } from './hype-score-chart';
import { resolveHypeState, type HypeState, type LevelConfig } from './studio-config';

/** Rolling timed score samples for the glance activity sparkline. */
export const ACTIVITY_SPARK_POINTS = 28;
/** Minimum gap between appended samples — keeps the line from updating too fast. */
export const ACTIVITY_SAMPLE_MIN_INTERVAL_MS = 900;
/** Intermediate points drawn when scrubbing across hype bands. */
export const ACTIVITY_STATE_TRANSITION_STEPS = 5;
/** Spacing between synthetic transition sample timestamps. */
export const ACTIVITY_TRANSITION_STEP_MS = 70;
/** Score delta that force-appends even inside the throttle window. */
export const ACTIVITY_SCORE_JUMP_THRESHOLD = 18;

export interface ActivitySample {
	score: number;
	atMs: number;
}

export interface ActivityAxisLabel {
	xPct: number;
	label: string;
}

export interface ActivityGradientStop {
	offsetPct: number;
	color: string;
}

type LevelMins = Record<HypeState, Pick<LevelConfig, 'minScore'>>;

/** Seed a flat series ending at now, spaced by sample interval. */
export function seedActivitySeries(
	score: number,
	nowMs: number,
	points: number = ACTIVITY_SPARK_POINTS,
	intervalMs: number = ACTIVITY_SAMPLE_MIN_INTERVAL_MS
): ActivitySample[] {
	const value = Math.max(0, score);
	const count = Math.max(2, points);
	return Array.from({ length: count }, (_, index) => ({
		score: value,
		atMs: nowMs - (count - 1 - index) * intervalMs
	}));
}

/** Append one sample when interval allows; always refresh latest score in-window. */
export function appendActivitySample(
	samples: ActivitySample[],
	score: number,
	nowMs: number,
	maxPoints: number = ACTIVITY_SPARK_POINTS,
	minIntervalMs: number = ACTIVITY_SAMPLE_MIN_INTERVAL_MS
): ActivitySample[] {
	const value = Math.max(0, score);
	const last = samples.at(-1);
	if (!last) return [{ score: value, atMs: nowMs }];

	if (nowMs - last.atMs < minIntervalMs) {
		const updated = [...samples];
		updated[updated.length - 1] = { score: value, atMs: last.atMs };
		return updated;
	}

	const next = [...samples, { score: value, atMs: nowMs }];
	return next.length > maxPoints ? next.slice(next.length - maxPoints) : next;
}

/** Append one sample immediately, ignoring the min-interval throttle. */
export function forceAppendActivitySample(
	samples: ActivitySample[],
	score: number,
	atMs: number,
	maxPoints: number = ACTIVITY_SPARK_POINTS
): ActivitySample[] {
	const value = Math.max(0, score);
	const last = samples.at(-1);
	const nextAt = last ? Math.max(atMs, last.atMs + 1) : atMs;
	const next = [...samples, { score: value, atMs: nextAt }];
	return next.length > maxPoints ? next.slice(next.length - maxPoints) : next;
}

/**
 * Draw a short lerp trail so idle→feral (etc.) shows shape + state colors immediately.
 */
export function appendActivityStateTransition(
	samples: ActivitySample[],
	toScore: number,
	nowMs: number,
	options?: {
		maxPoints?: number;
		steps?: number;
		stepMs?: number;
	}
): ActivitySample[] {
	const maxPoints = options?.maxPoints ?? ACTIVITY_SPARK_POINTS;
	const steps = Math.max(2, options?.steps ?? ACTIVITY_STATE_TRANSITION_STEPS);
	const stepMs = options?.stepMs ?? ACTIVITY_TRANSITION_STEP_MS;
	const fromScore = samples.at(-1)?.score ?? 0;
	const target = Math.max(0, toScore);
	let next = samples;

	for (let step = 1; step <= steps; step += 1) {
		const t = step / steps;
		const score = Math.round(fromScore + (target - fromScore) * t);
		const atMs = nowMs - (steps - step) * stepMs;
		next = forceAppendActivitySample(next, score, atMs, maxPoints);
	}

	return next;
}

/** Advance series: seed when empty, paint state jumps, otherwise append/throttle. */
export function nextActivitySeries(
	samples: ActivitySample[],
	score: number,
	nowMs: number,
	options?: {
		maxPoints?: number;
		minIntervalMs?: number;
		levels?: LevelMins;
		transitionSteps?: number;
	}
): ActivitySample[] {
	const maxPoints = options?.maxPoints ?? ACTIVITY_SPARK_POINTS;
	const minIntervalMs = options?.minIntervalMs ?? ACTIVITY_SAMPLE_MIN_INTERVAL_MS;
	if (samples.length === 0) {
		return seedActivitySeries(score, nowMs, maxPoints, minIntervalMs);
	}

	const last = samples.at(-1);
	if (!last) {
		return seedActivitySeries(score, nowMs, maxPoints, minIntervalMs);
	}

	const value = Math.max(0, score);
	const levels = options?.levels;
	if (levels) {
		const prevState = resolveHypeState(last.score, levels);
		const nextState = resolveHypeState(value, levels);
		if (prevState !== nextState) {
			return appendActivityStateTransition(samples, value, nowMs, {
				maxPoints,
				...(options?.transitionSteps !== undefined
					? { steps: options.transitionSteps }
					: {})
			});
		}
	}

	if (Math.abs(value - last.score) >= ACTIVITY_SCORE_JUMP_THRESHOLD) {
		return forceAppendActivitySample(samples, value, nowMs, maxPoints);
	}

	return appendActivitySample(samples, value, nowMs, maxPoints, minIntervalMs);
}

/** Relative time label for axis ticks (e.g. −30s, now). */
export function formatActivityAgeLabel(ageMs: number): string {
	const ageSec = Math.max(0, Math.round(ageMs / 1000));
	if (ageSec <= 0) return 'now';
	if (ageSec < 60) return `−${ageSec}s`;
	const mins = Math.round(ageSec / 60);
	return `−${mins}m`;
}

/** Three time ticks across the sample window. */
export function activityAxisLabels(
	samples: readonly ActivitySample[],
	nowMs: number
): ActivityAxisLabel[] {
	if (samples.length === 0) return [];
	const first = samples[0];
	const last = samples[samples.length - 1];
	if (!first || !last) return [];

	const pick = (sample: ActivitySample, xPct: number): ActivityAxisLabel => ({
		xPct,
		label: formatActivityAgeLabel(nowMs - sample.atMs)
	});

	if (samples.length === 1) return [pick(first, 100)];

	const mid = samples[Math.floor((samples.length - 1) / 2)] ?? first;
	return [pick(first, 0), pick(mid, 50), pick(last, 100)];
}

/** Horizontal gradient stops colored by hype band at each sample. */
export function activityGradientStops(
	samples: readonly ActivitySample[],
	levels: LevelMins
): ActivityGradientStop[] {
	if (samples.length === 0) return [];
	const lastIndex = samples.length - 1;
	const stops: ActivityGradientStop[] = [];

	for (let index = 0; index < samples.length; index += 1) {
		const sample = samples[index];
		if (!sample) continue;
		const state = resolveHypeState(sample.score, levels);
		const color = HYPE_STATE_CHART_COLORS[state];
		const offsetPct = lastIndex === 0 ? 100 : (index / lastIndex) * 100;
		const prev = stops.at(-1);
		if (prev && prev.color === color) {
			prev.offsetPct = offsetPct;
			continue;
		}
		stops.push({ offsetPct, color });
	}

	return stops;
}

export function activityScores(samples: readonly ActivitySample[]): number[] {
	return samples.map((sample) => sample.score);
}

/**
 * Exponential moving average — damps scrub/wobble spikes before draw.
 * `alpha` closer to 1 tracks raw scores; lower values read smoother.
 */
export function smoothActivityScores(scores: readonly number[], alpha = 0.16): number[] {
	if (scores.length === 0) return [];
	const clamped = Math.min(1, Math.max(0.05, alpha));
	const out: number[] = [];
	let prev = scores[0] ?? 0;
	for (const score of scores) {
		prev = clamped * score + (1 - clamped) * prev;
		out.push(prev);
	}
	const last = scores[scores.length - 1];
	if (last !== undefined && out.length > 0) {
		out[out.length - 1] = last;
	}
	return out;
}
