import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { env } from '$env/dynamic/private';
import type { HypeState } from '$lib/database.types';
import { runHypeTick } from '$lib/server/hype-recompute';
import { triggerSentimentOnSpike } from '$lib/server/sentiment/pipeline';
import { createSupabaseAdminClient } from '$lib/server/supabase-admin';

function isAuthorized(request: Request): boolean {
	const secret = env.CRON_SECRET;
	if (!secret) return false;
	const headerSecret = request.headers.get('x-cron-secret');
	if (headerSecret === secret) return true;
	const auth = request.headers.get('authorization');
	return auth === `Bearer ${secret}`;
}

/** Periodic hype recompute for all active sessions (decay + config-driven thresholds). */
export const GET: RequestHandler = async ({ request }) => {
	if (!isAuthorized(request)) {
		return json({ ok: false, error: 'Unauthorized' }, { status: 401 });
	}

	const admin = createSupabaseAdminClient();
	const results = await runHypeTick(admin);
	const spikes = results.filter((row) => row.spike);

	for (const spike of spikes) {
		await triggerSentimentOnSpike(admin, {
			sessionId: spike.sessionId,
			score: spike.score,
			state: spike.state as HypeState,
			spike: true
		}).catch((error: unknown) => {
			console.error('sentiment pipeline failed during hype tick', error);
		});
	}

	return json({
		ok: true,
		sessions: results.length,
		updated: results.filter((row) => row.changed).length,
		spikes: spikes.length
	});
};

export const POST = GET;
