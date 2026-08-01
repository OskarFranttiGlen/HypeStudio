import type { HypeState } from './studio-config';

export type HypePulseAccent = 'green' | 'orange' | 'cyan' | 'purple';

export type HypePulseMetricId = 'chatVelocity' | 'reactionDensity' | 'giftedSubs' | 'raids';

export interface HypePulseMetric {
	id: HypePulseMetricId;
	label: string;
	value: string;
	unit: string;
	/** 0–100 bar fill for intensity / session progress. */
	fillPct: number;
	accent: HypePulseAccent;
}

interface PulseSnapshot {
	chatVelocity: number;
	reactionDensity: number;
	giftedSubs: number;
	raids: number;
}

/** Cap used to map chat velocity into a progress fill. */
const CHAT_VELOCITY_CAP = 50;
/** Cap used to map reaction density (× baseline) into a progress fill. */
const REACTION_DENSITY_CAP = 4;
/** Soft session caps for gifted-sub / raid fill bars. */
const GIFTED_SUBS_CAP = 120;
const RAIDS_CAP = 3;

const BY_STATE: Record<HypeState, PulseSnapshot> = {
	idle: {
		chatVelocity: 3,
		reactionDensity: 0.4,
		giftedSubs: 1,
		raids: 0
	},
	active: {
		chatVelocity: 8,
		reactionDensity: 0.8,
		giftedSubs: 12,
		raids: 0
	},
	hyped: {
		chatVelocity: 14,
		reactionDensity: 1.0,
		giftedSubs: 45,
		raids: 1
	},
	feral: {
		chatVelocity: 42,
		reactionDensity: 3.2,
		giftedSubs: 103,
		raids: 2
	}
};

function clampFill(value: number, cap: number): number {
	if (cap <= 0) return 0;
	return Math.max(0, Math.min(100, Math.round((value / cap) * 100)));
}

function formatDensity(value: number): string {
	return value.toFixed(1);
}

/** Map simulated / live hype state to pulse metrics for the dashboard strip. */
export function hypePulseMetricsForState(state: HypeState): HypePulseMetric[] {
	const snap = BY_STATE[state];
	return [
		{
			id: 'chatVelocity',
			label: 'Chat velocity',
			value: String(snap.chatVelocity),
			unit: 'msg / 10s',
			fillPct: clampFill(snap.chatVelocity, CHAT_VELOCITY_CAP),
			accent: 'green'
		},
		{
			id: 'reactionDensity',
			label: 'Reaction density',
			value: formatDensity(snap.reactionDensity),
			unit: '× baseline',
			fillPct: clampFill(snap.reactionDensity, REACTION_DENSITY_CAP),
			accent: 'orange'
		},
		{
			id: 'giftedSubs',
			label: 'Gifted subs',
			value: String(snap.giftedSubs),
			unit: 'this session',
			fillPct: clampFill(snap.giftedSubs, GIFTED_SUBS_CAP),
			accent: 'purple'
		},
		{
			id: 'raids',
			label: 'Raids',
			value: String(snap.raids),
			unit: 'this session',
			fillPct: clampFill(snap.raids, RAIDS_CAP),
			accent: 'cyan'
		}
	];
}
