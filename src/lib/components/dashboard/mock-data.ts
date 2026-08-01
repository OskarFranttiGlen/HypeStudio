import { createDefaultConfig, HYPE_STATES, type HypeState } from './studio-config';
import { buildVodUrl, parseClipTimestampSeconds } from './clip-export';

export type { HypeState };

export interface ClipSuggestion {
	id: string;
	minuteLabel: string;
	timestamp: string;
	clipScore: number;
	summary: string;
	vodUrl?: string | null;
}

export interface SentimentItem {
	id: string;
	time: string;
	sentiment: 'hyped' | 'positive' | 'neutral' | 'angry';
	summary: string;
	suggestedAction: string | null;
	topics: string[];
	/** Gemini confidence 0–1 when available. */
	confidence?: number | null;
}

export interface TimelinePoint {
	minute: number;
	score: number;
	state: HypeState;
}

export interface SessionStat {
	id: string;
	label: string;
	value: string;
	hint: string;
	series: number[];
	chart: 'area' | 'bars';
}

export interface PastSession {
	id: string;
	dateLabel: string;
	duration: string;
	peakScore: number;
	peakState: HypeState;
	clips: number;
	title: string;
}

export interface DashboardMock {
	streamer: string;
	channel: string;
	displayName: string;
	bio: string;
	avatarInitials: string;
	kickUrl: string;
	followersLabel: string;
	joinedLabel: string;
	sessionId: string;
	overlayUrl: string;
	live: boolean;
	stats: SessionStat[];
	clips: ClipSuggestion[];
	sentiments: SentimentItem[];
	timeline: TimelinePoint[];
	pastSessions: PastSession[];
}

const defaultLevels = createDefaultConfig().levels;

export const stateMeta: Record<HypeState, { label: string; hint: string }> = Object.fromEntries(
	HYPE_STATES.map((state) => [
		state,
		{
			label: defaultLevels[state].label,
			hint: defaultLevels[state].hint
		}
	])
) as Record<HypeState, { label: string; hint: string }>;

const DEMO_VOD_BASE = 'https://kick.com/xqc/videos/demo-stream-vod';

function demoClipVodUrl(timestamp: string): string {
	return buildVodUrl(DEMO_VOD_BASE, parseClipTimestampSeconds(timestamp)) ?? DEMO_VOD_BASE;
}

export const dashboardMock: DashboardMock = {
	streamer: 'xQc',
	channel: 'xqc',
	displayName: 'xQc',
	bio: 'Variety chaos. Clips, raids, and feral chat energy.',
	avatarInitials: 'XQ',
	kickUrl: 'https://kick.com/xqc',
	followersLabel: '2.4M',
	joinedLabel: 'Mar 2024',
	sessionId: '8f429a1a-3e28-4fbb-9c12-demo0001',
	overlayUrl:
		'http://localhost:5173/overlay/00000000-0000-4000-8000-000000000001?pos=br&scale=1&opacity=1',
	live: true,
	stats: [
		{
			id: 'messages',
			label: 'Messages',
			value: '48.2K',
			hint: 'Live now',
			chart: 'area',
			series: [12, 14, 18, 22, 28, 31, 35, 42, 48, 46, 49, 52]
		},
		{
			id: 'peak',
			label: 'Peak score',
			value: '210',
			hint: 'Feral @ 1:10',
			chart: 'bars',
			series: [8, 22, 41, 55, 148, 92, 38, 210, 120, 64, 175, 48]
		},
		{
			id: 'clips',
			label: 'Clip ready',
			value: '4',
			hint: 'This session',
			chart: 'bars',
			series: [0, 0, 1, 1, 2, 2, 2, 3, 3, 4, 4, 4]
		},
		{
			id: 'uptime',
			label: 'Uptime',
			value: '2h 14m',
			hint: 'Session clock',
			chart: 'area',
			series: [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120]
		}
	],
	clips: [
		{
			id: 'c1',
			minuteLabel: '42:18',
			timestamp: '0:42:18',
			clipScore: 96,
			summary: 'Chat erupting after 1v5 clutch in Round 5',
			vodUrl: demoClipVodUrl('0:42:18')
		},
		{
			id: 'c2',
			minuteLabel: '1:08:04',
			timestamp: '1:08:04',
			clipScore: 88,
			summary: 'Raid wave + sub bombs stacking into feral spike',
			vodUrl: demoClipVodUrl('1:08:04')
		},
		{
			id: 'c3',
			minuteLabel: '1:31:40',
			timestamp: '1:31:40',
			clipScore: 81,
			summary: 'Funny fail clip — chat roasting in sync',
			vodUrl: demoClipVodUrl('1:31:40')
		},
		{
			id: 'c4',
			minuteLabel: '2:05:12',
			timestamp: '2:05:12',
			clipScore: 74,
			summary: 'Comeback win; mods and VIPs driving score',
			vodUrl: demoClipVodUrl('2:05:12')
		}
	],
	sentiments: [
		{
			id: 's1',
			time: '2m ago',
			sentiment: 'hyped',
			summary: 'Chat erupting after a clutch play in Round 5',
			suggestedAction: 'Thank chat for the clutch play.',
			topics: ['clutch', 'valorant', 'round5'],
			confidence: 0.88
		},
		{
			id: 's2',
			time: '18m ago',
			sentiment: 'positive',
			summary: 'Subs celebrating a new emote unlock',
			suggestedAction: 'Shout out the new emote and ask chat to spam it.',
			topics: ['subs', 'emotes'],
			confidence: 0.76
		},
		{
			id: 's3',
			time: '41m ago',
			sentiment: 'angry',
			summary: 'Ban wave debate after spam raid',
			suggestedAction: 'Acknowledge the raid and reset chat rules calmly.',
			topics: ['moderation', 'raid'],
			confidence: 0.71
		}
	],
	timeline: [
		{ minute: 0, score: 8, state: 'idle' },
		{ minute: 10, score: 22, state: 'active' },
		{ minute: 20, score: 41, state: 'active' },
		{ minute: 30, score: 55, state: 'active' },
		{ minute: 40, score: 148, state: 'hyped' },
		{ minute: 50, score: 92, state: 'hyped' },
		{ minute: 60, score: 38, state: 'active' },
		{ minute: 70, score: 210, state: 'feral' },
		{ minute: 80, score: 120, state: 'hyped' },
		{ minute: 90, score: 64, state: 'active' },
		{ minute: 100, score: 175, state: 'hyped' },
		{ minute: 110, score: 48, state: 'active' },
		{ minute: 120, score: 28, state: 'active' },
		{ minute: 130, score: 12, state: 'idle' }
	],
	pastSessions: [
		{
			id: 'ps1',
			dateLabel: 'Yesterday',
			duration: '4h 02m',
			peakScore: 248,
			peakState: 'feral',
			clips: 7,
			title: 'Ranked grind + subathon tease'
		},
		{
			id: 'ps2',
			dateLabel: 'Fri',
			duration: '3h 18m',
			peakScore: 191,
			peakState: 'hyped',
			clips: 5,
			title: 'Just Chatting raid train'
		},
		{
			id: 'ps3',
			dateLabel: 'Wed',
			duration: '5h 41m',
			peakScore: 302,
			peakState: 'feral',
			clips: 11,
			title: 'Tournament watch party'
		}
	]
};

export function peakMoments(timeline: TimelinePoint[], limit = 3): TimelinePoint[] {
	return [...timeline]
		.filter((p) => p.state === 'hyped' || p.state === 'feral')
		.sort((a, b) => b.score - a.score)
		.slice(0, limit);
}
