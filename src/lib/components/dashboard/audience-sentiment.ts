import type { HypeState } from './studio-config';

/** Illustrative snapshots keyed by hype state — not Gemini or live chat counts. */

export type AudienceSentimentTrend = 'cooling' | 'steady' | 'rising' | 'spiking';

export interface AudienceSentimentSnapshot {
	trend: AudienceSentimentTrend;
	label: string;
	emoji: string;
	score: number;
	negative: number;
	neutral: number;
	positive: number;
}

const BY_STATE: Record<HypeState, AudienceSentimentSnapshot> = {
	idle: {
		trend: 'cooling',
		label: 'Quiet room',
		emoji: '😌',
		score: 42,
		negative: 18,
		neutral: 140,
		positive: 48
	},
	active: {
		trend: 'rising',
		label: 'Warming up',
		emoji: '🙂',
		score: 61,
		negative: 24,
		neutral: 96,
		positive: 88
	},
	hyped: {
		trend: 'steady',
		label: 'Very positive',
		emoji: '🤩',
		score: 78,
		negative: 21,
		neutral: 66,
		positive: 126
	},
	feral: {
		trend: 'spiking',
		label: 'Off the charts',
		emoji: '🔥',
		score: 94,
		negative: 38,
		neutral: 42,
		positive: 168
	}
};

/** Map simulated / live hype state to an audience-sentiment snapshot for the dashboard card. */
export function audienceSentimentForState(state: HypeState): AudienceSentimentSnapshot {
	return { ...BY_STATE[state] };
}

export function audienceSentimentTrendLabel(trend: AudienceSentimentTrend): string {
	return trend.toUpperCase();
}

export function audienceSentimentBarPercents(snapshot: AudienceSentimentSnapshot): {
	negative: number;
	neutral: number;
	positive: number;
} {
	const total = snapshot.negative + snapshot.neutral + snapshot.positive;
	if (total <= 0) return { negative: 33, neutral: 34, positive: 33 };
	return {
		negative: Math.max(8, Math.round((snapshot.negative / total) * 100)),
		neutral: Math.max(8, Math.round((snapshot.neutral / total) * 100)),
		positive: Math.max(8, Math.round((snapshot.positive / total) * 100))
	};
}
