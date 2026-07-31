import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { assertAdminUser } from '$lib/server/admin-auth';
import { simulateChatForUser } from '$lib/server/admin-simulate-chat';
import { triggerSentimentOnSpike } from '$lib/server/sentiment/pipeline';
import { createSupabaseAdminClient } from '$lib/server/supabase-admin';
import type { HypeState } from '$lib/database.types';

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
	const content = typeof record?.content === 'string' ? record.content : 'Pog';

	if (!authUserId) throw error(400, 'Missing authUserId');

	const admin = createSupabaseAdminClient();
	const result = await simulateChatForUser(admin, { authUserId, content });

	if (!result.ok) {
		const status = result.error === 'channel_not_found' ? 404 : 422;
		return json({ ok: false, error: result.error }, { status });
	}

	if (result.spike && !result.duplicate) {
		void triggerSentimentOnSpike(admin, {
			sessionId: result.sessionId,
			score: result.score,
			state: result.state as HypeState,
			spike: true
		}).catch((err: unknown) => {
			console.error('admin simulate sentiment failed', err);
		});
	}

	return json(result);
};
