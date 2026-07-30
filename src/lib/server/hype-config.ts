import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/database.types';
import {
	applyHypeConfigPayload,
	hypeConfigRowToPayload,
	payloadFromDefaults,
	studioConfigToHypeConfigInsert,
	type HypeConfigPayload
} from '$lib/components/dashboard/hype-config-persist';
import { createDefaultConfig, type StudioConfig } from '$lib/components/dashboard/studio-config';

export async function loadHypeConfigPayload(
	supabase: SupabaseClient<Database>,
	sessionId: string
): Promise<HypeConfigPayload | null> {
	const { data } = await supabase
		.from('hype_config')
		.select('session_id, window_seconds, t1, t2, t3, caption_enabled, updated_at')
		.eq('session_id', sessionId)
		.maybeSingle();

	if (!data) return null;
	return hypeConfigRowToPayload(data);
}

export function mergeHypeConfigIntoStudio(
	base: StudioConfig,
	payload: HypeConfigPayload | null
): StudioConfig {
	if (!payload) return base;
	return applyHypeConfigPayload(base, payload);
}

export function defaultStudioConfigFromDb(): StudioConfig {
	return mergeHypeConfigIntoStudio(createDefaultConfig(), payloadFromDefaults());
}

export async function upsertHypeConfigForSession(
	supabase: SupabaseClient<Database>,
	sessionId: string,
	payload: HypeConfigPayload
): Promise<void> {
	const row = studioConfigToHypeConfigInsert(
		sessionId,
		mergeHypeConfigIntoStudio(createDefaultConfig(), payload),
		payload.captionEnabled
	);
	const { error } = await supabase.from('hype_config').upsert(row, { onConflict: 'session_id' });
	if (error) throw error;
}

export async function resolveActiveSessionId(
	supabase: SupabaseClient<Database>,
	userId: string
): Promise<string | null> {
	const { data: channel } = await supabase
		.from('channels')
		.select('kick_channel_id')
		.eq('auth_user_id', userId)
		.maybeSingle();

	if (!channel) return null;

	const { data: session } = await supabase
		.from('sessions')
		.select('id')
		.eq('channel_id', channel.kick_channel_id)
		.is('ended_at', null)
		.order('started_at', { ascending: false })
		.limit(1)
		.maybeSingle();

	return session?.id ?? null;
}
