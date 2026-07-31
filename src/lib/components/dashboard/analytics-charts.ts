import type { TimelinePoint } from './mock-data';
import type { HypeState } from './studio-config';
import type { HypeScoreChartPoint } from './hype-score-chart';
import { formatMinuteLabel } from './hype-score-chart';

export type { HypeScoreChartPoint };
export {
	formatMinuteLabel,
	hypeStateColor,
	toHypeScoreChartData,
	HYPE_STATE_CHART_COLORS
} from './hype-score-chart';

export interface ChartTheme {
	stroke: string;
	gradientStops: readonly [string, string];
	barFill: string;
}

export type StatChartId = 'messages' | 'peak' | 'clips' | 'uptime';

export const STAT_CHART_THEMES: Record<StatChartId, ChartTheme> = {
	messages: {
		stroke: '#38bdf8',
		gradientStops: [
			'color-mix(in srgb, #38bdf8 65%, transparent)',
			'color-mix(in srgb, #38bdf8 10%, transparent)'
		],
		barFill: '#38bdf8'
	},
	peak: {
		stroke: '#fbbf24',
		gradientStops: [
			'color-mix(in srgb, #fbbf24 70%, transparent)',
			'color-mix(in srgb, #fbbf24 12%, transparent)'
		],
		barFill: '#fbbf24'
	},
	clips: {
		stroke: '#a78bfa',
		gradientStops: [
			'color-mix(in srgb, #a78bfa 65%, transparent)',
			'color-mix(in srgb, #a78bfa 10%, transparent)'
		],
		barFill: '#a78bfa'
	},
	uptime: {
		stroke: '#53fc18',
		gradientStops: [
			'color-mix(in srgb, #53fc18 55%, transparent)',
			'color-mix(in srgb, #53fc18 8%, transparent)'
		],
		barFill: '#53fc18'
	}
};

export const HYPE_CHART_THEME: ChartTheme = {
	stroke: '#53fc18',
	gradientStops: [
		'color-mix(in srgb, #38bdf8 55%, transparent)',
		'color-mix(in srgb, #53fc18 70%, transparent)'
	],
	barFill: '#53fc18'
};

export interface IndexValuePoint {
	index: number;
	value: number;
}

export interface TimelineBarPoint {
	minute: number;
	score: number;
	state: HypeState;
	minuteLabel: string;
}

export function statTheme(statId: string): ChartTheme {
	if (statId === 'viewers') return STAT_CHART_THEMES.messages;
	return STAT_CHART_THEMES[statId as StatChartId] ?? STAT_CHART_THEMES.messages;
}

export function toIndexSeries(series: number[]): IndexValuePoint[] {
	return series.map((value, index) => ({ index, value }));
}

export function toTimelineBarData(timeline: TimelinePoint[]): TimelineBarPoint[] {
	return timeline.map((point) => ({
		minute: point.minute,
		score: point.score,
		state: point.state,
		minuteLabel: formatMinuteLabel(point.minute)
	}));
}
