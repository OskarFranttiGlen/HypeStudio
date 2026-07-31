import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import type { HypeState } from '$lib/components/dashboard/studio-config';
import { HYPE_STATES } from '$lib/components/dashboard/studio-config';
import { assertAdminUser } from '$lib/server/admin-auth';
import { listAdminSimulateTargets } from '$lib/server/admin-targets';
import { simulateHypeForUser } from '$lib/server/admin-simulate-hype';
import { createSupabaseAdminClient } from '$lib/server/supabase-admin';

function isHypeState(value: unknown): value is HypeState {
	return typeof value === 'string' && (HYPE_STATES as readonly string[]).includes(value);
}

export const POST: RequestHandler = async ({ locals, request }) => {
	const {
		data: { user }
	} = await locals.supabase.auth.getUser();
	assertAdminUser(user);

	let body: unknown;
	try {
		body = await request.json();
	} catch {
		throw error(400, 'Invalid JSON');
	}

	const record = body && typeof body === 'object' ? (body as Record<string, unknown>) : null;
	const authUserId = typeof record?.authUserId === 'string' ? record.authUserId.trim() : '';
	const state = record?.state;

	if (!authUserId) throw error(400, 'Missing authUserId');
	if (!isHypeState(state)) throw error(400, 'Invalid state');

	const admin = createSupabaseAdminClient();
	const targets = await listAdminSimulateTargets(admin);
	const target = targets.find((row) => row.authUserId === authUserId);
	const username = target?.username ?? 'streamer';

	const result = await simulateHypeForUser(admin, { authUserId, username, state });

	if (!result.ok) {
		return json(
			{
				ok: false,
				error: result.error,
				...(result.step ? { step: result.step } : {}),
				...(result.detail ? { detail: result.detail } : {})
			},
			{ status: 422 }
		);
	}

	return json(result);
};
