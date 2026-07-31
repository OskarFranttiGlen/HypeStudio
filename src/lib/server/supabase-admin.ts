import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/database.types';
import { getSupabasePublicConfig, getSupabaseServiceRoleKey } from '$lib/server/env';
import { assertServiceRoleKey } from '$lib/server/service-role-key';

let adminClient: SupabaseClient<Database> | null = null;

/** Service-role client for webhooks and background ingest. Never import in browser code. */
export function createSupabaseAdminClient(): SupabaseClient<Database> {
	if (adminClient) return adminClient;
	const { url } = getSupabasePublicConfig();
	const serviceRoleKey = getSupabaseServiceRoleKey();
	assertServiceRoleKey(serviceRoleKey);
	adminClient = createClient<Database>(url, serviceRoleKey, {
		auth: { persistSession: false, autoRefreshToken: false }
	});
	return adminClient;
}
