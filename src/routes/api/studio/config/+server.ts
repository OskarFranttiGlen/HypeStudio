import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { createDefaultConfig } from '$lib/components/dashboard/studio-config';
import { studioConfigToPayload } from '$lib/components/dashboard/hype-config-persist';
import { isAuthBypassEnabled } from '$lib/server/auth-bypass';
import {
	loadHypeConfigPayload,
	resolveActiveSessionId,
	upsertHypeConfigForSession
} from '$lib/server/hype-config';
import {
	loadStudioSettings,
	mergeStudioConfigWithSession,
	parseStudioConfig,
	upsertStudioSettings
} from '$lib/server/studio-settings';

async function resolveMergedConfig(
	supabase: Parameters<typeof loadStudioSettings>[0],
	userId: string,
	sessionId: string | null
) {
	const stored = (await loadStudioSettings(supabase, userId)) ?? createDefaultConfig();
	if (!sessionId) return stored;

	const sessionPayload = await loadHypeConfigPayload(supabase, sessionId);
	return mergeStudioConfigWithSession(stored, sessionPayload);
}

export const GET: RequestHandler = async ({ locals }) => {
	if (isAuthBypassEnabled()) {
		return json({ ok: true, bypass: true, config: createDefaultConfig(), sessionId: null });
	}

	const {
		data: { user }
	} = await locals.supabase.auth.getUser();
	if (!user) throw error(401, 'Unauthorized');

	const sessionId = await resolveActiveSessionId(locals.supabase, user.id);
	const config = await resolveMergedConfig(locals.supabase, user.id, sessionId);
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

	let body: unknown;
	try {
		body = await request.json();
	} catch {
		throw error(400, 'Invalid JSON');
	}

	const parsed = parseStudioConfig(body);
	if (!parsed.ok) throw error(400, parsed.error);

	await upsertStudioSettings(locals.supabase, user.id, parsed.value);

	const sessionId = await resolveActiveSessionId(locals.supabase, user.id);
	if (sessionId) {
		await upsertHypeConfigForSession(
			locals.supabase,
			sessionId,
			studioConfigToPayload(parsed.value)
		);
	}

	return json({ ok: true, sessionId });
};
