import { describe, expect, it } from 'vitest';

const STARTED = '2026-07-31T10:00:00.000Z';

function row(
	minutesAfterStart: number,
	score: number,
	state: 'idle' | 'active' | 'hyped' | 'feral'
) {
	return {
		score,
		state,
		sampled_at: new Date(Date.parse(STARTED) + minutesAfterStart * 60_000).toISOString()
	};
}

function fakeSupabase(scores: ReturnType<typeof row>[], messageCount: number) {
	return {
		from(table: string) {
			if (table === 'hype_scores') {
				return {
					select: () => ({
						eq: () => ({
							order: () => ({ limit: () => Promise.resolve({ data: scores }) })
						})
					})
				};
			}
			return {
				select: () => ({
					eq: () => Promise.resolve({ count: messageCount })
				})
			};
		}
	};
}

describe('session metrics', () => {
	it('derives timeline, clip spikes, and stats from hype scores', async () => {
		const { loadActiveSessionMetrics } = await import('./session-metrics');
		const scores = [
			row(0, 8, 'idle'),
			row(10, 22, 'active'),
			row(20, 41, 'active'),
			row(30, 148, 'hyped'),
			row(40, 92, 'hyped'),
			row(50, 38, 'active'),
			row(60, 210, 'feral'),
			row(70, 120, 'hyped'),
			row(80, 64, 'active')
		];
		const metrics = await loadActiveSessionMetrics(fakeSupabase(scores, 1240) as never, {
			id: 's1',
			started_at: STARTED,
			ended_at: null,
			vod_url: 'https://kick.com/demo/videos/session-vod'
		});

		expect(metrics.timeline).toHaveLength(9);
		expect(metrics.timeline[6]).toMatchObject({ minute: 60, score: 210, state: 'feral' });

		expect(metrics.clipsReady).toBeGreaterThan(0);
		expect(metrics.clips[0]?.summary).toContain('spike');
		expect(metrics.clips[0]?.vodUrl).toContain('https://kick.com/demo/videos/session-vod?t=');

		const peakStat = metrics.stats.find((s) => s.id === 'peak');
		expect(peakStat?.value).toBe('210');
		const messagesStat = metrics.stats.find((s) => s.id === 'messages');
		expect(messagesStat?.value).toBe('1.2K');
	});

	it('returns empty metrics without an active session', async () => {
		const { loadActiveSessionMetrics } = await import('./session-metrics');
		const metrics = await loadActiveSessionMetrics(fakeSupabase([], 0) as never, null);
		expect(metrics).toEqual({ timeline: [], stats: [], clips: [], clipsReady: 0 });
	});
});
