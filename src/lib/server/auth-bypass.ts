import { env as envPrivate } from '$env/dynamic/private';
import type { User } from '@supabase/supabase-js';
import { DEV_OVERLAY_USER_ID } from '$lib/overlay/session';

/** Dev-only: skip Kick OAuth and open /dashboard without a real session. Never enable in production. */
export function isAuthBypassEnabled(): boolean {
	if (import.meta.env.PROD) return false;
	const value = envPrivate.AUTH_BYPASS?.trim().toLowerCase();
	return value === 'true' || value === '1' || value === 'yes';
}

export function createDevBypassUser(): User {
	return {
		id: DEV_OVERLAY_USER_ID,
		aud: 'authenticated',
		role: 'authenticated',
		email: 'dev@localhost',
		phone: '',
		created_at: '2026-01-01T00:00:00.000Z',
		app_metadata: { provider: 'dev-bypass' },
		user_metadata: { name: 'Dev Streamer', username: 'devstreamer' },
		identities: [],
		factors: []
	};
}

/** @deprecated Use DEV_OVERLAY_USER_ID — alias kept for older imports. */
export const DEV_BYPASS_OVERLAY_SESSION_ID = DEV_OVERLAY_USER_ID;
