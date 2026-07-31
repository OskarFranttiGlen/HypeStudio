import type { SupabaseClient } from '@supabase/supabase-js';
import { createDefaultConfig, type StudioConfig } from '$lib/components/dashboard/studio-config';
import { loadHypeConfigPayload } from '$lib/server/hype-config';
import { loadSessionMessageCount } from '$lib/server/session-header-stats';
import { loadStudioSettings, mergeStudioConfigWithSession } from '$lib/server/studio-settings';

export interface DashboardShellExtras {
	studioConfig: StudioConfig;
	hypeState: { state: string; score: number } | null;
	messageCount: string | null;
}

interface ActiveSessionRef {
	id: string;
}

/** Studio config + header stats — fetched once client-side, not on every tab nav. */
export async function loadDashboardShellExtras(
	supabase: SupabaseClient,
	authUserId: string,
	activeSession: ActiveSessionRef | null
): Promise<DashboardShellExtras> {
	const [hypeStateResult, storedStudio, sessionPayload, messageCount] = await Promise.all([
		activeSession
			? supabase
					.from('hype_states')
					.select('state, score, updated_at')
					.eq('session_id', activeSession.id)
					.maybeSingle()
			: Promise.resolve({ data: null }),
		loadStudioSettings(supabase, authUserId),
		activeSession ? loadHypeConfigPayload(supabase, activeSession.id) : Promise.resolve(null),
		loadSessionMessageCount(supabase, activeSession?.id ?? null)
	]);

	const studioConfig = mergeStudioConfigWithSession(
		storedStudio ?? createDefaultConfig(),
		sessionPayload
	);

	const hypeState = hypeStateResult.data
		? { state: hypeStateResult.data.state, score: Number(hypeStateResult.data.score) }
		: null;

	return { studioConfig, hypeState, messageCount };
}
