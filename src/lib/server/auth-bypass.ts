import { env as envPrivate } from '$env/dynamic/private';
import type { User } from '@supabase/supabase-js';

/** Dev-only: skip Kick OAuth and open /dashboard without a real session. Never enable in production. */
export function isAuthBypassEnabled(): boolean {
	const value = envPrivate.AUTH_BYPASS?.trim().toLowerCase();
	return value === 'true' || value === '1' || value === 'yes';
}

export function createDevBypassUser(): User {
	return {
		id: '00000000-0000-0000-0000-000000000001',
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

export const DEV_BYPASS_OVERLAY_SESSION_ID = 'dev-overlay-preview';
