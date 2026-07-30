import { createServerClient } from '@supabase/ssr';
import { env as envPublic } from '$env/dynamic/public';
import type { Database } from '$lib/database.types';
import type { Cookies } from '@sveltejs/kit';

/**
 * Server-side Supabase client. Use in +page.server.ts / +server.ts / hooks.server.ts.
 */
export function createSupabaseServerClient(cookies: Cookies) {
	return createServerClient<Database>(
		envPublic.PUBLIC_SUPABASE_URL ?? '',
		envPublic.PUBLIC_SUPABASE_ANON_KEY ?? '',
		{
			cookies: {
				get: (key) => cookies.get(key) ?? '',
				set: (key, value, options) => {
					cookies.set(key, value, { ...options, path: '/' });
				},
				remove: (key, options) => {
					cookies.delete(key, { ...options, path: '/' });
				}
			}
		}
	);
}
