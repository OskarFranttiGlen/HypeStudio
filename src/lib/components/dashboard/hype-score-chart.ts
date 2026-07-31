import type { TimelinePoint } from './mock-data';
import type { HypeState } from './studio-config';

export interface HypeScoreChartPoint {
	minute: number;
	score: number;
	state: HypeState;
	minuteLabel: string;
}

export const HYPE_STATE_CHART_COLORS: Record<HypeState, string> = {
	idle: '#8b949e',
	active: '#38bdf8',
	hyped: '#53fc18',
	feral: '#fbbf24'
};

export const HYPE_SCORE_GRADIENT_STOPS = [
	'color-mix(in srgb, #38bdf8 55%, transparent)',
	'color-mix(in srgb, #53fc18 70%, transparent)',
	'color-mix(in srgb, #fbbf24 45%, transparent)'
] as const;

export function formatMinuteLabel(minute: number): string {
	const hrs = Math.floor(minute / 60);
	const mins = minute % 60;
	return hrs > 0 ? `${hrs}:${String(mins).padStart(2, '0')}` : `${mins}m`;
}

export function toHypeScoreChartData(timeline: TimelinePoint[]): HypeScoreChartPoint[] {
	return timeline.map((point) => ({
		minute: point.minute,
		score: point.score,
		state: point.state,
		minuteLabel: formatMinuteLabel(point.minute)
	}));
}

export function hypeStateColor(state: HypeState): string {
	return HYPE_STATE_CHART_COLORS[state];
}
