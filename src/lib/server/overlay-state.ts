import type { SupabaseClient } from '@supabase/supabase-js';
import type { HypeState } from '$lib/components/dashboard/studio-config';
import { DEFAULT_THRESHOLDS } from '$lib/hype-engine/score';
import { resolveOverlayPlacement, resolvePetSlots } from '$lib/overlay/resolve-settings';
import {
	defaultOverlayDecayConfig,
	defaultOverlayPayload,
	isDevOverlayUser,
	isOverlayUserId,
	type OverlayDecayConfig,
	type OverlayStatePayload
} from '$lib/overlay/session';
import { loadStudioSettings } from '$lib/server/studio-settings';

async function loadOverlayDecayConfig(
	supabase: SupabaseClient,
	sessionId: string
): Promise<OverlayDecayConfig> {
	const { data } = await supabase
		.from('hype_config')
		.select('window_seconds, t1, t2, t3')
		.eq('session_id', sessionId)
		.maybeSingle();

	if (!data) return defaultOverlayDecayConfig();

	return {
		windowSeconds: data.window_seconds ?? defaultOverlayDecayConfig().windowSeconds,
		thresholds: {
			t1: Number(data.t1 ?? DEFAULT_THRESHOLDS.t1),
			t2: Number(data.t2 ?? DEFAULT_THRESHOLDS.t2),
			t3: Number(data.t3 ?? DEFAULT_THRESHOLDS.t3)
		}
	};
}

export async function resolveOverlayStateForUser(
	supabase: SupabaseClient,
	userId: string
): Promise<OverlayStatePayload | null> {
	if (!isOverlayUserId(userId)) return null;

	const studioConfig = isDevOverlayUser(userId) ? null : await loadStudioSettings(supabase, userId);
	const pets = resolvePetSlots(studioConfig);
	const placement = resolveOverlayPlacement(studioConfig);

	if (isDevOverlayUser(userId)) {
		return { ...defaultOverlayPayload(userId), pets, placement };
	}

	const { data: channel } = await supabase
		.from('channels')
		.select('kick_channel_id')
		.eq('auth_user_id', userId)
		.maybeSingle();

	if (!channel) return { ...defaultOverlayPayload(userId), pets, placement };

	const { data: activeSession } = await supabase
		.from('sessions')
		.select('id')
		.eq('channel_id', channel.kick_channel_id)
		.is('ended_at', null)
		.order('started_at', { ascending: false })
		.limit(1)
		.maybeSingle();

	if (!activeSession) return { ...defaultOverlayPayload(userId), pets, placement };

	const [{ data: hypeState }, decay] = await Promise.all([
		supabase
			.from('hype_states')
			.select('state, score, updated_at, simulated_until')
			.eq('session_id', activeSession.id)
			.maybeSingle(),
		loadOverlayDecayConfig(supabase, activeSession.id)
	]);

	return {
		userId,
		sessionId: activeSession.id,
		state: (hypeState?.state as HypeState | undefined) ?? 'idle',
		score: Number(hypeState?.score ?? 0),
		updatedAt: hypeState?.updated_at ?? null,
		simulatedUntil: hypeState?.simulated_until ?? null,
		decay,
		live: true,
		preview: false,
		pets,
		placement
	};
}
