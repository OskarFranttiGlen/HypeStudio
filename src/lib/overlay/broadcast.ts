import { OVERLAY_BROADCAST_CHANNEL, type OverlayBroadcastMessage } from '$lib/overlay/session';
import type { HypeState } from '$lib/components/dashboard/studio-config';

let channel: BroadcastChannel | null = null;

function getChannel(): BroadcastChannel | null {
	if (typeof BroadcastChannel === 'undefined') return null;
	if (!channel) channel = new BroadcastChannel(OVERLAY_BROADCAST_CHANNEL);
	return channel;
}

export function publishOverlayHype(
	userId: string,
	state: HypeState,
	score: number,
	preview: boolean
): void {
	const msg: OverlayBroadcastMessage = { type: 'hype', userId, state, score, preview };
	getChannel()?.postMessage(msg);
}
