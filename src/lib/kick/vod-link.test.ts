import { describe, expect, it } from 'vitest';
import { buildKickVideoUrl, pickSessionVodVideo } from './vod-link';

describe('buildKickVideoUrl', () => {
	it('builds canonical Kick VOD page URL', () => {
		expect(buildKickVideoUrl('xqc', 'abc123')).toBe('https://kick.com/xqc/videos/abc123');
	});
});

describe('pickSessionVodVideo', () => {
	const startedAt = '2026-07-31T10:00:00.000Z';

	it('returns null when no videos match session window', () => {
		expect(
			pickSessionVodVideo(
				[{ uuid: 'v1', created_at: '2026-07-31T08:00:00.000Z' }],
				startedAt
			)
		).toBeNull();
	});

	it('picks the newest video created after session start', () => {
		const picked = pickSessionVodVideo(
			[
				{ uuid: 'older', created_at: '2026-07-31T10:05:00.000Z' },
				{ uuid: 'newer', created_at: '2026-07-31T10:45:00.000Z' },
				{ uuid: 'too-late', created_at: '2026-07-31T15:30:00.000Z' }
			],
			startedAt
		);
		expect(picked?.uuid).toBe('newer');
	});

	it('accepts start_time when created_at is missing', () => {
		const picked = pickSessionVodVideo(
			[{ uuid: 'vod-1', start_time: '2026-07-31T10:12:00.000Z' }],
			startedAt
		);
		expect(picked?.uuid).toBe('vod-1');
	});
});
