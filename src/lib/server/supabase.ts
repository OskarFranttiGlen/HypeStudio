import { createServerClient } from '@supabase/ssr';
import { env as envPublic } from '$env/dynamic/public';
import type { Cookies } from '@sveltejs/kit';

/**
 * Server-side Supabase client. Use in +page.server.ts / +server.ts / hooks.server.ts.
 * Reads cookies from the request and writes refreshed session cookies back.
 *
 * Note: PUBLIC_* vars are read from $env/dynamic/public (SvelteKit convention).
 */
export function createSupabaseServerClient(cookies: Cookies) {
	return createServerClient(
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
