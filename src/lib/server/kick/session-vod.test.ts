import { beforeEach, describe, expect, it, vi } from 'vitest';

const { fetchKickChannelVideos } = vi.hoisted(() => ({
	fetchKickChannelVideos: vi.fn()
}));

vi.mock('$lib/server/kick/client', () => ({
	fetchKickChannelVideos
}));

import { resolveAndStoreSessionVodUrl, setSessionVodUrl } from './session-vod';

describe('setSessionVodUrl', () => {
	it('updates sessions.vod_url for the session id', async () => {
		const eq = vi.fn().mockResolvedValue({ error: null });
		const update = vi.fn().mockReturnValue({ eq });
		const supabase = { from: vi.fn().mockReturnValue({ update }) };

		await setSessionVodUrl(supabase as never, 'session-1', 'https://kick.com/demo/videos/v1');

		expect(supabase.from).toHaveBeenCalledWith('sessions');
		expect(update).toHaveBeenCalledWith({ vod_url: 'https://kick.com/demo/videos/v1' });
		expect(eq).toHaveBeenCalledWith('id', 'session-1');
	});

	it('stores null when Kick has no VOD yet', async () => {
		const update = vi.fn().mockReturnValue({ eq: vi.fn().mockResolvedValue({ error: null }) });
		const supabase = { from: vi.fn().mockReturnValue({ update }) };

		await setSessionVodUrl(supabase as never, 'session-1', null);

		expect(update).toHaveBeenCalledWith({ vod_url: null });
	});
});

describe('resolveAndStoreSessionVodUrl', () => {
	beforeEach(() => {
		fetchKickChannelVideos.mockReset();
	});

	it('writes resolved VOD URL after session end', async () => {
		fetchKickChannelVideos.mockResolvedValue([
			{ uuid: 'vod-abc', created_at: '2026-07-31T10:30:00.000Z' }
		]);

		const update = vi.fn().mockReturnValue({ eq: vi.fn().mockResolvedValue({ error: null }) });
		const supabase = { from: vi.fn().mockReturnValue({ update }) };

		const url = await resolveAndStoreSessionVodUrl(supabase as never, {
			sessionId: 'session-1',
			channelSlug: 'demo',
			sessionStartedAt: '2026-07-31T10:00:00.000Z'
		});

		expect(url).toBe('https://kick.com/demo/videos/vod-abc');
		expect(update).toHaveBeenCalledWith({ vod_url: url });
	});

	it('stores null when channel videos cannot be fetched', async () => {
		fetchKickChannelVideos.mockRejectedValue(new Error('blocked'));

		const update = vi.fn().mockReturnValue({ eq: vi.fn().mockResolvedValue({ error: null }) });
		const supabase = { from: vi.fn().mockReturnValue({ update }) };

		const url = await resolveAndStoreSessionVodUrl(supabase as never, {
			sessionId: 'session-1',
			channelSlug: 'demo',
			sessionStartedAt: '2026-07-31T10:00:00.000Z'
		});

		expect(url).toBeNull();
		expect(update).toHaveBeenCalledWith({ vod_url: null });
	});
});
