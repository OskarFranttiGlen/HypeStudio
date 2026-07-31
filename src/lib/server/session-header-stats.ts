import type { SupabaseClient } from '@supabase/supabase-js';

function compactCount(count: number): string {
	if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
	return String(count);
}

/** Lightweight header metric — avoids full timeline load on every tab. */
export async function loadSessionMessageCount(
	supabase: SupabaseClient,
	sessionId: string | null
): Promise<string | null> {
	if (!sessionId) return null;
	const { count } = await supabase
		.from('messages')
		.select('id', { count: 'exact', head: true })
		.eq('session_id', sessionId);
	return compactCount(count ?? 0);
}
