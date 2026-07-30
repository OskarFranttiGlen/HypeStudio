import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import type { HypeState } from '$lib/database.types';
import { runSentimentPipeline, readSentimentPipelineEnv } from '$lib/server/sentiment/pipeline';
import { createSupabaseAdminClient } from '$lib/server/supabase-admin';

export const POST: RequestHandler = async ({ request }) => {
	let body: unknown;
	try {
		body = await request.json();
	} catch {
		return json({ ok: false, error: 'invalid_json' }, { status: 400 });
	}

	const record = body && typeof body === 'object' ? (body as Record<string, unknown>) : null;
	const sessionId = typeof record?.sessionId === 'string' ? record.sessionId : null;
	const score = typeof record?.score === 'number' ? record.score : null;
	const state = typeof record?.state === 'string' ? record.state : null;

	if (!sessionId || score === null || !state) {
		return json({ ok: false, error: 'missing_fields' }, { status: 422 });
	}

	const admin = createSupabaseAdminClient();
	const result = await runSentimentPipeline(admin, {
		sessionId,
		score,
		state: state as HypeState,
		env: readSentimentPipelineEnv()
	});

	return json({ ok: true, result });
};
