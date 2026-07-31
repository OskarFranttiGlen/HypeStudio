import { redirect } from '@sveltejs/kit';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import type { Database } from '$lib/database.types';
import { needsEmailCollection } from '$lib/server/auth-email';
import { formatKickOAuthError } from '$lib/kick-oauth';
import { getProviderAccessToken } from '$lib/server/kick/identity';
import { provisionStreamerFromAuth } from '$lib/server/kick/provision';
import { safeNextPath } from '$lib/server/safe-next-path';
import { createSupabaseAdminClient } from '$lib/server/supabase-admin';

export const AUTH_EXCHANGE_TIMEOUT_MS = 15_000;

export interface AuthCallbackInput {
	url: URL;
	supabase: SupabaseClient<Database>;
	waitUntil?: (promise: Promise<unknown>) => void;
}

export async function withAuthTimeout<T>(
	promise: Promise<T>,
	timeoutMs: number,
	label: string
): Promise<T> {
	let timer: ReturnType<typeof setTimeout> | undefined;
	const timeout = new Promise<never>((_, reject) => {
		timer = setTimeout(() => reject(new Error(`${label}_timeout`)), timeoutMs);
	});
	try {
		return await Promise.race([promise, timeout]);
	} finally {
		if (timer) clearTimeout(timer);
	}
}

function scheduleProvision(
	user: User,
	accessToken: string | null,
	waitUntil?: (promise: Promise<unknown>) => void
): void {
	const task = provisionStreamerFromAuth(createSupabaseAdminClient(), user, accessToken).catch(
		(provisionError: unknown) => {
			const message =
				provisionError instanceof Error ? provisionError.message : 'Provisioning failed';
			console.error('auth callback provision failed', message);
		}
	);
	if (waitUntil) waitUntil(task);
	else void task;
}

export async function handleAuthCallback(input: AuthCallbackInput): Promise<never> {
	const code = input.url.searchParams.get('code');
	const next = safeNextPath(input.url.searchParams.get('next')) ?? '/dashboard';
	const errorDescription =
		input.url.searchParams.get('error_description') ?? input.url.searchParams.get('error');

	if (errorDescription) {
		throw redirect(
			303,
			`/?error=${encodeURIComponent(formatKickOAuthError(errorDescription, input.url.origin))}`
		);
	}

	if (code) {
		const { error } = await withAuthTimeout(
			input.supabase.auth.exchangeCodeForSession(code),
			AUTH_EXCHANGE_TIMEOUT_MS,
			'auth_exchange'
		);
		if (error) {
			throw redirect(303, `/?error=${encodeURIComponent(error.message)}`);
		}
	}

	const {
		data: { user }
	} = await withAuthTimeout(
		input.supabase.auth.getUser(),
		AUTH_EXCHANGE_TIMEOUT_MS,
		'auth_get_user'
	);

	if (!user) {
		if (code) {
			throw redirect(
				303,
				`/?error=${encodeURIComponent('No session after sign-in. Check Supabase redirect URLs.')}`
			);
		}
		throw redirect(303, '/');
	}

	const {
		data: { session }
	} = await input.supabase.auth.getSession();
	scheduleProvision(user, getProviderAccessToken(session), input.waitUntil);

	if (needsEmailCollection(user)) {
		throw redirect(303, `/auth/email?next=${encodeURIComponent(next)}`);
	}

	throw redirect(303, next);
}
