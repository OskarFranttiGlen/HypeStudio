import { listAdminSimulateTargets } from '$lib/server/admin-targets';
import { createSupabaseAdminClient } from '$lib/server/supabase-admin';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const admin = createSupabaseAdminClient();
	const targets = await listAdminSimulateTargets(admin);
	return { targets };
};
