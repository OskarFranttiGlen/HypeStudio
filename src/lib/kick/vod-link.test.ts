import { describe, expect, it } from 'vitest';
import {
	buildKickVideoUrl,
	kickVideoId,
	pickSessionVodVideo,
	resolveKickSessionVodUrl
} from './vod-link';

describe('buildKickVideoUrl', () => {
	it('builds canonical Kick VOD page URL', () => {
		expect(buildKickVideoUrl('xqc', 'abc123')).toBe('https://kick.com/xqc/videos/abc123');
	});
});

describe('kickVideoId', () => {
	it('prefers uuid', () => {
		expect(kickVideoId({ uuid: 'uuid-1', slug: 'slug-1' })).toBe('uuid-1');
	});

	it('falls back to slug when uuid is missing', () => {
		expect(kickVideoId({ slug: 'slug-1' })).toBe('slug-1');
	});

	it('returns null when both ids are missing or empty', () => {
		expect(kickVideoId({})).toBeNull();
		expect(kickVideoId({ uuid: '', slug: '' })).toBeNull();
	});
});

describe('pickSessionVodVideo', () => {
	const startedAt = '2026-07-31T10:00:00.000Z';

	it('returns null when no videos match session window', () => {
		expect(
			pickSessionVodVideo([{ uuid: 'v1', created_at: '2026-07-31T08:00:00.000Z' }], startedAt)
		).toBeNull();
	});

	it('returns null when session start timestamp is invalid', () => {
		expect(pickSessionVodVideo([{ uuid: 'v1', created_at: startedAt }], 'not-a-date')).toBeNull();
	});

	it('skips videos with no parseable timestamp', () => {
		expect(pickSessionVodVideo([{ uuid: 'v1', created_at: 'garbage' }], startedAt)).toBeNull();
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

describe('resolveKickSessionVodUrl', () => {
	const startedAt = '2026-07-31T10:00:00.000Z';

	it('returns null when no matching video is found', () => {
		expect(resolveKickSessionVodUrl([], 'xqc', startedAt)).toBeNull();
	});

	it('returns null when the picked video has no usable id', () => {
		expect(resolveKickSessionVodUrl([{ created_at: startedAt }], 'xqc', startedAt)).toBeNull();
	});

	it('builds the VOD URL for the picked video', () => {
		expect(
			resolveKickSessionVodUrl(
				[{ uuid: 'vod-uuid', created_at: '2026-07-31T10:10:00.000Z' }],
				'xqc',
				startedAt
			)
		).toBe('https://kick.com/xqc/videos/vod-uuid');
	});
});
