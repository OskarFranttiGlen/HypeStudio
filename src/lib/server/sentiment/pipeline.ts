import { env } from '$env/dynamic/private';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database, HypeState } from '$lib/database.types';
import { resolveAuthorRole } from '$lib/hype-engine/score';
import { analyzeSentiment as defaultAnalyzeSentiment } from '$lib/server/gemini/client';
import type { SentimentAnalysis, SentimentInput } from '$lib/server/gemini/types';
import {
	estimateTokenCostUsd,
	isOverCircuitBreaker,
	startOfUtcDay
} from '$lib/server/sentiment/budget';

const DEBOUNCE_MS = 60_000;
const MAX_MESSAGES = 200;

export interface SentimentPipelineEnv {
	dailyBudgetUsd: number;
	circuitBreakerUsd: number;
}

export interface SentimentPipelineOptions {
	sessionId: string;
	score: number;
	state: HypeState;
	now?: Date;
	analyzeSentiment?: (input: SentimentInput) => Promise<SentimentAnalysis>;
	env?: SentimentPipelineEnv;
	log?: (message: string) => void;
}

export type SentimentPipelineResult =
	| 'success'
	| 'parse_error'
	| 'analysis_error'
	| 'debounced'
	| 'empty_messages'
	| 'budget_exceeded'
	| 'invalid_state';

function isHypeSpikeState(state: HypeState): boolean {
	return state === 'hyped' || state === 'feral';
}

async function readDailySpendUsd(admin: SupabaseClient<Database>, now: Date): Promise<number> {
	const { data } = await admin
		.from('sentiment_summaries')
		.select('input_tokens, output_tokens')
		.gte('created_at', startOfUtcDay(now));

	return (data ?? []).reduce((total, row) => {
		const input = row.input_tokens ?? 0;
		const output = row.output_tokens ?? 0;
		return total + estimateTokenCostUsd(input, output);
	}, 0);
}

async function isDebounced(
	admin: SupabaseClient<Database>,
	sessionId: string,
	now: Date
): Promise<boolean> {
	const { data } = await admin
		.from('sentiment_summaries')
		.select('created_at')
		.eq('session_id', sessionId)
		.order('created_at', { ascending: false })
		.limit(1);

	const lastCreatedAt = data?.[0]?.created_at;
	if (!lastCreatedAt) return false;

	return now.getTime() - Date.parse(lastCreatedAt) < DEBOUNCE_MS;
}

async function loadSentimentMessages(
	admin: SupabaseClient<Database>,
	sessionId: string
): Promise<SentimentInput['messages']> {
	const { data: rows } = await admin
		.from('messages')
		.select('content, author_user_id, created_at')
		.eq('session_id', sessionId)
		.order('created_at', { ascending: false })
		.limit(MAX_MESSAGES);

	const messages = rows ?? [];
	if (messages.length === 0) return [];

	const authorIds = [...new Set(messages.map((row) => row.author_user_id))];
	const { data: authors } = authorIds.length
		? await admin.from('users').select('*').in('kick_user_id', authorIds)
		: { data: [] as Database['public']['Tables']['users']['Row'][] };

	const authorMap = new Map((authors ?? []).map((author) => [author.kick_user_id, author]));

	return messages
		.slice()
		.reverse()
		.map((row) => {
			const user = authorMap.get(row.author_user_id);
			return {
				content: row.content,
				author: user?.username ?? row.author_user_id,
				role: resolveAuthorRole({
					isBroadcaster: user?.is_broadcaster ?? false,
					isModerator: user?.is_moderator ?? false,
					isVip: user?.is_vip ?? false,
					isSubscriber: (user?.subscriber_tier ?? 0) > 0
				}),
				created_at: row.created_at
			};
		});
}

export async function runSentimentPipeline(
	admin: SupabaseClient<Database>,
	options: SentimentPipelineOptions
): Promise<SentimentPipelineResult> {
	const now = options.now ?? new Date();
	const log = options.log ?? (() => undefined);
	const analyze = options.analyzeSentiment ?? defaultAnalyzeSentiment;
	const env = options.env ?? { dailyBudgetUsd: 5, circuitBreakerUsd: 20 };

	if (!isHypeSpikeState(options.state)) {
		return 'invalid_state';
	}

	if (await isDebounced(admin, options.sessionId, now)) {
		return 'debounced';
	}

	const spentUsd = await readDailySpendUsd(admin, now);
	if (isOverCircuitBreaker(spentUsd, env.circuitBreakerUsd)) {
		log(
			`sentiment pipeline paused: daily spend $${spentUsd.toFixed(4)} >= breaker $${env.circuitBreakerUsd}`
		);
		return 'budget_exceeded';
	}

	if (spentUsd >= env.dailyBudgetUsd) {
		log(`sentiment pipeline over daily budget: $${spentUsd.toFixed(4)} >= $${env.dailyBudgetUsd}`);
	}

	const messages = await loadSentimentMessages(admin, options.sessionId);
	if (messages.length === 0) {
		return 'empty_messages';
	}

	const { data: session } = await admin
		.from('sessions')
		.select('started_at')
		.eq('id', options.sessionId)
		.maybeSingle();

	const input: SentimentInput = {
		session_id: options.sessionId,
		messages,
		stream_started_at: session?.started_at ?? now.toISOString(),
		current_hype_score: options.score,
		current_state: options.state
	};

	const analysis = await analyze(input);
	if (!analysis.ok) {
		if (analysis.raw_response) {
			await admin.from('sentiment_errors').insert({
				session_id: options.sessionId,
				raw_response: analysis.raw_response,
				error: analysis.error
			});
			return 'parse_error';
		}

		return 'analysis_error';
	}

	await admin.from('sentiment_summaries').insert({
		session_id: options.sessionId,
		summary: analysis.summary,
		suggested_action: analysis.suggested_action,
		sentiment: analysis.sentiment,
		topics: analysis.topics,
		confidence: analysis.confidence,
		input_tokens: analysis.input_tokens ?? null,
		output_tokens: analysis.output_tokens ?? null,
		hype_score: options.score,
		state: options.state
	});

	return 'success';
}

export function readSentimentPipelineEnv(): SentimentPipelineEnv {
	return {
		dailyBudgetUsd: Number(env.GEMINI_DAILY_BUDGET_USD ?? 5),
		circuitBreakerUsd: Number(env.GEMINI_CIRCUIT_BREAKER_USD ?? 20)
	};
}

export async function triggerSentimentOnSpike(
	admin: SupabaseClient<Database>,
	payload: { sessionId: string; score: number; state: HypeState; spike: boolean }
): Promise<void> {
	if (!payload.spike) return;
	await runSentimentPipeline(admin, {
		sessionId: payload.sessionId,
		score: payload.score,
		state: payload.state as HypeState,
		env: readSentimentPipelineEnv()
	});
}
