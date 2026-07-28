import { createBrowserClient } from '@supabase/ssr';
import { env } from '$env/dynamic/public';

/**
 * Browser-side Supabase client. Use in +page.svelte / client-side scripts.
 */
export const supabaseBrowser = createBrowserClient(
	env.PUBLIC_SUPABASE_URL ?? '',
	env.PUBLIC_SUPABASE_ANON_KEY ?? ''
);
