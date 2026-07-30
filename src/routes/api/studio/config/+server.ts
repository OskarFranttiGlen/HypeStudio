import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import {
	parseHypeConfigPayload,
	payloadFromDefaults
} from '$lib/components/dashboard/hype-config-persist';
import { isAuthBypassEnabled } from '$lib/server/auth-bypass';
import {
	loadHypeConfigPayload,
	resolveActiveSessionId,
	upsertHypeConfigForSession
} from '$lib/server/hype-config';

export const GET: RequestHandler = async ({ locals }) => {
	if (isAuthBypassEnabled()) {
		return json({ ok: true, bypass: true, config: payloadFromDefaults() });
	}

	const {
		data: { user }
	} = await locals.supabase.auth.getUser();
	if (!user) throw error(401, 'Unauthorized');

	const sessionId = await resolveActiveSessionId(locals.supabase, user.id);
	if (!sessionId) {
		return json({ ok: true, config: payloadFromDefaults(), sessionId: null });
	}

	const config = (await loadHypeConfigPayload(locals.supabase, sessionId)) ?? payloadFromDefaults();
	return json({ ok: true, config, sessionId });
};

export const PUT: RequestHandler = async ({ locals, request }) => {
	if (isAuthBypassEnabled()) {
		return json({ ok: true, bypass: true });
	}

	const {
		data: { user }
	} = await locals.supabase.auth.getUser();
	if (!user) throw error(401, 'Unauthorized');

	const sessionId = await resolveActiveSessionId(locals.supabase, user.id);
	if (!sessionId) throw error(404, 'No active session');

	let body: unknown;
	try {
		body = await request.json();
	} catch {
		throw error(400, 'Invalid JSON');
	}

	const parsed = parseHypeConfigPayload(body);
	if (!parsed.ok) throw error(400, parsed.error);

	await upsertHypeConfigForSession(locals.supabase, sessionId, parsed.value);
	return json({ ok: true, sessionId });
};
