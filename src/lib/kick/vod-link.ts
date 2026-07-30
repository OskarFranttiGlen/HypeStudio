/** Kick channel VOD metadata from kick.com public API (best-effort; not in Dev API). */
export interface KickChannelVideo {
	uuid?: string;
	slug?: string;
	created_at?: string;
	start_time?: string;
}

const SESSION_VOD_MAX_AGE_MS = 4 * 60 * 60 * 1000;

export function buildKickVideoUrl(channelSlug: string, videoId: string): string {
	return `https://kick.com/${channelSlug}/videos/${videoId}`;
}

function videoTimestamp(video: KickChannelVideo): number | null {
	const raw = video.created_at ?? video.start_time;
	if (!raw) return null;
	const ms = Date.parse(raw);
	return Number.isFinite(ms) ? ms : null;
}

/** Pick newest VOD created after session start within a 4h window. */
export function pickSessionVodVideo(
	videos: KickChannelVideo[],
	sessionStartedAt: string
): KickChannelVideo | null {
	const startMs = Date.parse(sessionStartedAt);
	if (!Number.isFinite(startMs)) return null;

	let best: KickChannelVideo | null = null;
	let bestMs = -1;

	for (const video of videos) {
		const ts = videoTimestamp(video);
		if (ts === null || ts < startMs || ts - startMs > SESSION_VOD_MAX_AGE_MS) continue;
		if (ts > bestMs) {
			best = video;
			bestMs = ts;
		}
	}

	return best;
}

export function kickVideoId(video: KickChannelVideo): string | null {
	const id = video.uuid ?? video.slug;
	return id && id.length > 0 ? id : null;
}

export function resolveKickSessionVodUrl(
	videos: KickChannelVideo[],
	channelSlug: string,
	sessionStartedAt: string
): string | null {
	const picked = pickSessionVodVideo(videos, sessionStartedAt);
	const videoId = picked ? kickVideoId(picked) : null;
	return videoId ? buildKickVideoUrl(channelSlug, videoId) : null;
}
