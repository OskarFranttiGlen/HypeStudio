import type { HypeState, PetSlot } from '$lib/components/dashboard/studio-config';
import type { OverlayPlacement } from '$lib/overlay/params';
import { resolveOverlayPlacement, resolvePetSlots } from '$lib/overlay/resolve-settings';

/** Stable OBS key for auth-bypass / local preview — matches createDevBypassUser().id */
export const DEV_OVERLAY_USER_ID = '00000000-0000-4000-8000-000000000001';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isDevOverlayUser(userId: string): boolean {
	return userId === DEV_OVERLAY_USER_ID;
}

/** Overlay URLs are user-stable UUIDs (auth user id), not per-session secrets. */
export function isOverlayUserId(userId: string): boolean {
	return UUID_RE.test(userId);
}

export interface OverlayStatePayload {
	userId: string;
	state: HypeState;
	score: number;
	live: boolean;
	preview: boolean;
	sessionId?: string | null;
	pets: Record<HypeState, PetSlot>;
	placement: OverlayPlacement;
}

export function defaultOverlayPayload(userId: string): OverlayStatePayload {
	return {
		userId,
		state: 'idle',
		score: 0,
		live: false,
		preview: isDevOverlayUser(userId),
		pets: resolvePetSlots(null),
		placement: resolveOverlayPlacement(null)
	};
}

export const OVERLAY_BROADCAST_CHANNEL = 'hype-studio-overlay';

export interface OverlayBroadcastMessage {
	type: 'hype';
	userId: string;
	state: HypeState;
	score: number;
}
