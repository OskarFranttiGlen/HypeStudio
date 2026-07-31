import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/database.types';
import {
	computeWindowScore,
	DEFAULT_THRESHOLDS,
	resolveAuthorRole,
	resolveScoreState,
	type HypeThresholds,
	type MessageWeightInput
} from '$lib/hype-engine/score';

export type HypeStateName = 'idle' | 'active' | 'hyped' | 'feral';

export interface RecomputeSessionHypeResult {
	sessionId: string;
	score: number;
	state: HypeStateName;
	spike: boolean;
	changed: boolean;
	previousState: HypeStateName | null;
}

const SAMPLE_MIN_INTERVAL_MS = 1000;

function thresholdsFromConfig(
	config: {
		window_seconds: number | null;
		t1: number | null;
		t2: number | null;
		t3: number | null;
	} | null
): { windowSeconds: number; thresholds: HypeThresholds } {
	return {
		windowSeconds: config?.window_seconds ?? 30,
		thresholds: {
			t1: Number(config?.t1 ?? DEFAULT_THRESHOLDS.t1),
			t2: Number(config?.t2 ?? DEFAULT_THRESHOLDS.t2),
			t3: Number(config?.t3 ?? DEFAULT_THRESHOLDS.t3)
		}
	};
}

function detectSpike(previousState: HypeStateName | null, nextState: HypeStateName): boolean {
	return (
		(previousState === 'active' || previousState === 'idle') &&
		(nextState === 'hyped' || nextState === 'feral')
	);
}

async function loadWeightInputs(
	admin: SupabaseClient<Database>,
	sessionId: string,
	windowSeconds: number,
	now: Date
): Promise<MessageWeightInput[]> {
	const since = new Date(now.getTime() - windowSeconds * 1000).toISOString();
	const { data: recentMessages } = await admin
		.from('messages')
		.select('created_at, author_user_id')
		.eq('session_id', sessionId)
		.gte('created_at', since)
		.order('created_at', { ascending: true });

	const authorIds = [...new Set((recentMessages ?? []).map((row) => row.author_user_id))];
	const { data: authors } = authorIds.length
		? await admin.from('users').select('*').in('kick_user_id', authorIds)
		: { data: [] as Database['public']['Tables']['users']['Row'][] };

	const authorMap = new Map((authors ?? []).map((author) => [author.kick_user_id, author]));

	return (recentMessages ?? []).map((row) => {
		const user = authorMap.get(row.author_user_id);
		return {
			createdAt: new Date(row.created_at),
			now,
			windowSeconds,
			role: resolveAuthorRole({
				isBroadcaster: user?.is_broadcaster ?? false,
				isModerator: user?.is_moderator ?? false,
				isVip: user?.is_vip ?? false,
				isSubscriber: (user?.subscriber_tier ?? 0) > 0
			}),
			subscriberTier: user?.subscriber_tier ?? 0,
			isFounder: user?.is_founder ?? false,
			isVerified: user?.is_verified ?? false,
			accountCreatedAt: user?.account_created_at ? new Date(user.account_created_at) : null
		};
	});
}

async function shouldSampleScore(
	admin: SupabaseClient<Database>,
	sessionId: string,
	now: Date
): Promise<boolean> {
	const { data } = await admin
		.from('hype_scores')
		.select('sampled_at')
		.eq('session_id', sessionId)
		.order('sampled_at', { ascending: false })
		.limit(1)
		.maybeSingle();

	if (!data?.sampled_at) return true;
	return now.getTime() - Date.parse(data.sampled_at) >= SAMPLE_MIN_INTERVAL_MS;
}

/** Recompute weighted hype score for a session and persist hype_states (+ optional hype_scores sample). */
export async function recomputeSessionHype(
	admin: SupabaseClient<Database>,
	sessionId: string,
	now: Date = new Date()
): Promise<RecomputeSessionHypeResult> {
	const { data: pinnedRow } = await admin
		.from('hype_states')
		.select('state, score, simulated_until')
		.eq('session_id', sessionId)
		.maybeSingle();

	const hadSimulateHold = Boolean(pinnedRow?.simulated_until);
	if (pinnedRow?.simulated_until) {
		const holdUntil = Date.parse(pinnedRow.simulated_until);
		if (Number.isFinite(holdUntil) && holdUntil > now.getTime()) {
			return {
				sessionId,
				score: Number(pinnedRow.score),
				state: (pinnedRow.state as HypeStateName) ?? 'idle',
				spike: false,
				changed: false,
				previousState: (pinnedRow.state as HypeStateName | undefined) ?? null
			};
		}
	}

	const { data: config } = await admin
		.from('hype_config')
		.select('window_seconds, t1, t2, t3')
		.eq('session_id', sessionId)
		.maybeSingle();

	const { windowSeconds, thresholds } = thresholdsFromConfig(config);
	const weightInputs = await loadWeightInputs(admin, sessionId, windowSeconds, now);
	const score = computeWindowScore(weightInputs, now, windowSeconds);
	const state = resolveScoreState(score, thresholds);

	const { data: previousRow } = await admin
		.from('hype_states')
		.select('state, score')
		.eq('session_id', sessionId)
		.maybeSingle();

	const previousState = (previousRow?.state as HypeStateName | undefined) ?? null;
	const previousScore = previousRow?.score !== undefined ? Number(previousRow.score) : null;
	const spike = detectSpike(previousState, state);
	const changed =
		previousState !== state || previousScore === null || Math.abs(previousScore - score) >= 0.01;

	// Clear expired simulate holds even when score/state did not change.
	if (changed || hadSimulateHold) {
		await admin.from('hype_states').upsert({
			session_id: sessionId,
			state,
			score,
			simulated_until: null,
			...(spike ? { last_spike_at: now.toISOString() } : {}),
			updated_at: now.toISOString()
		});
	}

	if (changed && (await shouldSampleScore(admin, sessionId, now))) {
		await admin.from('hype_scores').insert({
			session_id: sessionId,
			score,
			state,
			sampled_at: now.toISOString()
		});
	}

	return { sessionId, score, state, spike, changed, previousState };
}

export async function listActiveSessionIds(admin: SupabaseClient<Database>): Promise<string[]> {
	const { data } = await admin.from('sessions').select('id').is('ended_at', null);
	return (data ?? []).map((row) => row.id);
}

export async function runHypeTick(
	admin: SupabaseClient<Database>,
	now: Date = new Date()
): Promise<RecomputeSessionHypeResult[]> {
	const sessionIds = await listActiveSessionIds(admin);
	const results: RecomputeSessionHypeResult[] = [];

	for (const sessionId of sessionIds) {
		results.push(await recomputeSessionHype(admin, sessionId, now));
	}

	return results;
}
