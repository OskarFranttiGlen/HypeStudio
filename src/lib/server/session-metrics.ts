import type { SupabaseClient } from '@supabase/supabase-js';
import type {
	ClipSuggestion,
	PastSession,
	SessionStat,
	TimelinePoint
} from '$lib/components/dashboard/mock-data';
import { buildVodUrl, parseClipTimestampSeconds } from '$lib/components/dashboard/clip-export';
import type { HypeState } from '$lib/components/dashboard/studio-config';

const HYPE_INTENSITY: Record<HypeState, number> = { idle: 0, active: 1, hyped: 2, feral: 3 };

export interface SessionMetrics {
	timeline: TimelinePoint[];
	stats: SessionStat[];
	clips: ClipSuggestion[];
	pastSessions: PastSession[];
	viewerCount: string | null;
	clipsReady: number;
}

interface HypeScoreRow {
	score: number;
	state: HypeState;
	sampled_at: string;
}

interface SessionRow {
	id: string;
	started_at: string;
	ended_at: string | null;
	vod_url?: string | null;
}

function minuteLabel(iso: string, startedAt: string): string {
	const elapsed = Math.max(0, (Date.parse(iso) - Date.parse(startedAt)) / 1000);
	const minutes = Math.floor(elapsed / 60);
	const seconds = Math.floor(elapsed % 60);
	return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

function compactCount(count: number): string {
	if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
	return String(count);
}

function durationLabel(startedAt: string, endedAt: string | null): string {
	const end = endedAt ? Date.parse(endedAt) : Date.now();
	const totalMinutes = Math.max(0, Math.round((end - Date.parse(startedAt)) / 60_000));
	const hours = Math.floor(totalMinutes / 60);
	const minutes = totalMinutes % 60;
	return hours > 0 ? `${hours}h ${String(minutes).padStart(2, '0')}m` : `${minutes}m`;
}

function dateLabel(iso: string): string {
	const date = new Date(iso);
	const today = new Date();
	const yesterday = new Date(today);
	yesterday.setDate(today.getDate() - 1);
	if (date.toDateString() === today.toDateString()) return 'Today';
	if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
	return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

function toTimeline(rows: HypeScoreRow[], startedAt: string): TimelinePoint[] {
	const startMs = Date.parse(startedAt);
	return rows.map((row) => ({
		minute: Math.max(0, Math.round((Date.parse(row.sampled_at) - startMs) / 60_000)),
		score: Math.round(row.score),
		state: row.state
	}));
}

/** Clips = top local-maxima spikes above 'hyped' intensity, spaced ≥5 min apart. */
function toClips(
	timeline: TimelinePoint[],
	startedAt: string,
	vodUrl: string | null
): ClipSuggestion[] {
	const startMs = Date.parse(startedAt);
	const candidates: TimelinePoint[] = [];
	for (let i = 1; i < timeline.length - 1; i += 1) {
		const point = timeline[i];
		const prev = timeline[i - 1];
		const next = timeline[i + 1];
		if (!point || !prev || !next) continue;
		if (HYPE_INTENSITY[point.state] < HYPE_INTENSITY.hyped) continue;
		if (point.score >= prev.score && point.score >= next.score) {
			candidates.push(point);
		}
	}
	candidates.sort((a, b) => b.score - a.score);
	const picked: TimelinePoint[] = [];
	for (const candidate of candidates) {
		if (picked.every((p) => Math.abs(p.minute - candidate.minute) >= 5)) {
			picked.push(candidate);
		}
		if (picked.length >= 6) break;
	}
	return picked
		.sort((a, b) => a.minute - b.minute)
		.map((point, index) => {
			const elapsedSeconds = point.minute * 60;
			const hours = Math.floor(elapsedSeconds / 3600);
			const minutes = Math.floor((elapsedSeconds % 3600) / 60);
			const timestamp =
				hours > 0 ? `${hours}:${String(minutes).padStart(2, '0')}:00` : `${minutes}:00`;
			return {
				id: `clip-${index}-${point.minute}`,
				minuteLabel: minuteLabel(
					new Date(startMs + elapsedSeconds * 1000).toISOString(),
					startedAt
				),
				timestamp,
				clipScore: Math.round(point.score),
				summary: `${point.state === 'feral' ? 'Wildcard' : 'Hyped'} spike — score ${Math.round(point.score)}`,
				vodUrl: buildVodUrl(vodUrl, parseClipTimestampSeconds(timestamp))
			};
		});
}

function toStats(
	timeline: TimelinePoint[],
	messageCount: number,
	startedAt: string,
	endedAt: string | null,
	clipsReady: number
): SessionStat[] {
	const peak = timeline.reduce((max, p) => (p.score > max.score ? p : max), {
		minute: 0,
		score: 0,
		state: 'idle' as HypeState
	});
	const sparkline = downsample(
		timeline.map((p) => p.score),
		12
	);
	return [
		{
			id: 'messages',
			label: 'Messages',
			value: compactCount(messageCount),
			hint: 'This session',
			chart: 'area',
			series: sparkline
		},
		{
			id: 'peak',
			label: 'Peak score',
			value: String(Math.round(peak.score)),
			hint: peak.score > 0 ? `${capitalize(peak.state)} @ ${peak.minute}m` : 'No spike yet',
			chart: 'bars',
			series: sparkline
		},
		{
			id: 'clips',
			label: 'Clip ready',
			value: String(clipsReady),
			hint: 'This session',
			chart: 'bars',
			series: cumulative(clipsReady, 12)
		},
		{
			id: 'uptime',
			label: 'Uptime',
			value: durationLabel(startedAt, endedAt),
			hint: 'Session clock',
			chart: 'area',
			series: cumulative(12, 12)
		}
	];
}

function capitalize(value: string): string {
	return value.charAt(0).toUpperCase() + value.slice(1);
}

function downsample(values: number[], target: number): number[] {
	if (values.length <= target) return values.length > 0 ? values : [0];
	const bucket = values.length / target;
	return Array.from({ length: target }, (_, i) => {
		const slice = values.slice(Math.floor(i * bucket), Math.floor((i + 1) * bucket));
		return Math.round(slice.reduce((a, b) => a + b, 0) / Math.max(1, slice.length));
	});
}

function cumulative(final: number, length: number): number[] {
	return Array.from({ length }, (_, i) => Math.round((final * (i + 1)) / length));
}

async function loadSessionMetrics(
	supabase: SupabaseClient,
	session: SessionRow
): Promise<Pick<SessionMetrics, 'timeline' | 'stats' | 'clips' | 'clipsReady'>> {
	const [{ data: scores }, { count: messageCount }] = await Promise.all([
		supabase
			.from('hype_scores')
			.select('score, state, sampled_at')
			.eq('session_id', session.id)
			.order('sampled_at', { ascending: true })
			.limit(2000),
		supabase
			.from('messages')
			.select('id', { count: 'exact', head: true })
			.eq('session_id', session.id)
	]);

	const rows = (scores ?? []) as HypeScoreRow[];
	const timeline = toTimeline(rows, session.started_at);
	const clips = toClips(timeline, session.started_at, session.vod_url ?? null);
	const stats = toStats(
		timeline,
		messageCount ?? 0,
		session.started_at,
		session.ended_at,
		clips.length
	);
	return { timeline, stats, clips, clipsReady: clips.length };
}

export async function loadActiveSessionMetrics(
	supabase: SupabaseClient,
	session: SessionRow | null
): Promise<Pick<SessionMetrics, 'timeline' | 'stats' | 'clips' | 'clipsReady'>> {
	if (!session) return { timeline: [], stats: [], clips: [], clipsReady: 0 };
	return loadSessionMetrics(supabase, session);
}

export async function loadPastSessions(
	supabase: SupabaseClient,
	channelId: string,
	limit = 5
): Promise<PastSession[]> {
	const { data: sessions } = await supabase
		.from('sessions')
		.select('id, started_at, ended_at')
		.eq('channel_id', channelId)
		.not('ended_at', 'is', null)
		.order('started_at', { ascending: false })
		.limit(limit);

	const rows = (sessions ?? []) as SessionRow[];
	if (rows.length === 0) return [];

	return Promise.all(
		rows.map(async (session) => {
			const { data: scores } = await supabase
				.from('hype_scores')
				.select('score, state')
				.eq('session_id', session.id)
				.order('score', { ascending: false })
				.limit(1);
			const peak = (scores?.[0] as Pick<HypeScoreRow, 'score' | 'state'> | undefined) ?? null;
			const { count: clips } = await supabase
				.from('sentiment_summaries')
				.select('id', { count: 'exact', head: true })
				.eq('session_id', session.id);
			return {
				id: session.id,
				dateLabel: dateLabel(session.started_at),
				duration: durationLabel(session.started_at, session.ended_at),
				peakScore: Math.round(peak?.score ?? 0),
				peakState: (peak?.state ?? 'idle') as HypeState,
				clips: clips ?? 0,
				title: `Stream — ${dateLabel(session.started_at)}`
			};
		})
	);
}
