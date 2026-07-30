import { decryptToken } from '$lib/server/crypto/token-cipher';

export interface ChannelTokenSource {
	kick_access_token: string | null;
}

/** Returns plaintext Kick access token from stored channel row, or null if unavailable. */
export function getChannelAccessToken(channel: ChannelTokenSource): string | null {
	if (!channel.kick_access_token) return null;

	try {
		return decryptToken(channel.kick_access_token);
	} catch {
		return null;
	}
}
