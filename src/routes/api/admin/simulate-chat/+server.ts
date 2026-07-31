import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { assertAdminUser } from '$lib/server/admin-auth';
import { listAdminSimulateTargets } from '$lib/server/admin-targets';
import { simulateChatForUser } from '$lib/server/admin-simulate-chat';
import { createSupabaseAdminClient } from '$lib/server/supabase-admin';
import { MOCK_CHAT_SCENARIOS, type MockChatScenario } from '$lib/server/admin-mock-chat';

function isScenario(value: unknown): value is MockChatScenario {
	return typeof value === 'string' && (MOCK_CHAT_SCENARIOS as readonly string[]).includes(value);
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
	const scenario = record?.scenario;
	const count =
		typeof record?.count === 'number' && Number.isFinite(record.count) && record.count > 0
			? Math.min(Math.floor(record.count), 200)
			: undefined;

	if (!authUserId) throw error(400, 'Missing authUserId');
	if (!isScenario(scenario)) throw error(400, 'Invalid scenario');

	const admin = createSupabaseAdminClient();
	const targets = await listAdminSimulateTargets(admin);
	const target = targets.find((row) => row.authUserId === authUserId);
	const username = target?.username ?? 'streamer';

	const input: {
		authUserId: string;
		username: string;
		scenario: MockChatScenario;
		count?: number;
	} = {
		authUserId,
		username,
		scenario
	};
	if (count !== undefined) input.count = count;

	const result = await simulateChatForUser(admin, input);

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
