import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/database.types';
import type { SentimentAnalysis } from '$lib/server/gemini/types';

const SESSION_ID = '11111111-1111-4111-8111-111111111111';
const NOW = new Date('2026-07-31T12:00:00.000Z');

function validAnalysis(): Extract<SentimentAnalysis, { ok: true }> {
	return {
		ok: true,
		summary: 'Chat erupting after clutch',
		suggested_action: 'Thank chat for the clutch moment.',
		sentiment: 'hyped',
		topics: ['clutch'],
		confidence: 0.9,
		input_tokens: 1000,
		output_tokens: 100,
		raw_response: '{}'
	};
}

type TableName = 'sentiment_summaries' | 'sentiment_errors' | 'sessions' | 'messages' | 'users';

interface MockState {
	lastSummaryAt: string | null;
	dailyTokens: Array<{ input_tokens: number | null; output_tokens: number | null }>;
	messages: Array<{
		content: string;
		author_user_id: string;
		created_at: string;
	}>;
	users: Array<{
		kick_user_id: string;
		username: string;
		is_broadcaster: boolean;
		is_moderator: boolean;
		is_vip: boolean;
		subscriber_tier: number;
	}>;
	insertedSummaries: unknown[];
	insertedErrors: unknown[];
}

function createMockAdmin(state: MockState): SupabaseClient<Database> {
	const from = vi.fn((table: TableName) => {
		if (table === 'sentiment_summaries') {
			return {
				select: () => ({
					eq: (_col: string, value: string) => ({
						order: () => ({
							limit: () =>
								Promise.resolve({
									data:
										value === SESSION_ID && state.lastSummaryAt
											? [{ created_at: state.lastSummaryAt }]
											: []
								})
						})
					}),
					gte: () => Promise.resolve({ data: state.dailyTokens })
				}),
				insert: (row: unknown) => {
					state.insertedSummaries.push(row);
					return Promise.resolve({ error: null });
				}
			};
		}

		if (table === 'sentiment_errors') {
			return {
				insert: (row: unknown) => {
					state.insertedErrors.push(row);
					return Promise.resolve({ error: null });
				}
			};
		}

		if (table === 'sessions') {
			return {
				select: () => ({
					eq: () => ({
						maybeSingle: () => Promise.resolve({ data: { started_at: '2026-07-31T10:00:00.000Z' } })
					})
				})
			};
		}

		if (table === 'messages') {
			return {
				select: () => ({
					eq: () => ({
						order: () => ({
							limit: () => Promise.resolve({ data: state.messages })
						})
					})
				})
			};
		}

		if (table === 'users') {
			return {
				select: () => ({
					in: () => Promise.resolve({ data: state.users })
				})
			};
		}

		throw new Error(`Unexpected table ${table}`);
	});

	return { from } as unknown as SupabaseClient<Database>;
}

describe('runSentimentPipeline', () => {
	it('skips when debounced within 60 seconds', async () => {
		const state: MockState = {
			lastSummaryAt: '2026-07-31T11:59:30.000Z',
			dailyTokens: [],
			messages: [{ content: 'Pog', author_user_id: '1', created_at: NOW.toISOString() }],
			users: [
				{
					kick_user_id: '1',
					username: 'fan1',
					is_broadcaster: false,
					is_moderator: false,
					is_vip: false,
					subscriber_tier: 0
				}
			],
			insertedSummaries: [],
			insertedErrors: []
		};

		const analyzeSentiment = vi.fn();
		const { runSentimentPipeline } = await import('./pipeline');
		const result = await runSentimentPipeline(createMockAdmin(state), {
			sessionId: SESSION_ID,
			score: 150,
			state: 'hyped',
			now: NOW,
			analyzeSentiment,
			env: {
				dailyBudgetUsd: 5,
				circuitBreakerUsd: 20
			}
		});

		expect(result).toBe('debounced');
		expect(analyzeSentiment).not.toHaveBeenCalled();
	});

	it('skips when there are no messages', async () => {
		const state: MockState = {
			lastSummaryAt: null,
			dailyTokens: [],
			messages: [],
			users: [],
			insertedSummaries: [],
			insertedErrors: []
		};

		const analyzeSentiment = vi.fn();
		const { runSentimentPipeline } = await import('./pipeline');
		const result = await runSentimentPipeline(createMockAdmin(state), {
			sessionId: SESSION_ID,
			score: 180,
			state: 'feral',
			now: NOW,
			analyzeSentiment,
			env: { dailyBudgetUsd: 5, circuitBreakerUsd: 20 }
		});

		expect(result).toBe('empty_messages');
		expect(analyzeSentiment).not.toHaveBeenCalled();
	});

	it('skips when daily spend exceeds circuit breaker', async () => {
		const state: MockState = {
			lastSummaryAt: null,
			dailyTokens: [{ input_tokens: 300_000_000, output_tokens: 0 }],
			messages: [{ content: 'Pog', author_user_id: '1', created_at: NOW.toISOString() }],
			users: [
				{
					kick_user_id: '1',
					username: 'fan1',
					is_broadcaster: false,
					is_moderator: false,
					is_vip: false,
					subscriber_tier: 0
				}
			],
			insertedSummaries: [],
			insertedErrors: []
		};

		const analyzeSentiment = vi.fn();
		const { runSentimentPipeline } = await import('./pipeline');
		const result = await runSentimentPipeline(createMockAdmin(state), {
			sessionId: SESSION_ID,
			score: 200,
			state: 'feral',
			now: NOW,
			analyzeSentiment,
			env: { dailyBudgetUsd: 5, circuitBreakerUsd: 20 }
		});

		expect(result).toBe('budget_exceeded');
		expect(analyzeSentiment).not.toHaveBeenCalled();
	});

	it('inserts summary on successful analysis', async () => {
		const state: MockState = {
			lastSummaryAt: null,
			dailyTokens: [],
			messages: [{ content: 'Pog', author_user_id: '1', created_at: NOW.toISOString() }],
			users: [
				{
					kick_user_id: '1',
					username: 'fan1',
					is_broadcaster: false,
					is_moderator: false,
					is_vip: false,
					subscriber_tier: 0
				}
			],
			insertedSummaries: [],
			insertedErrors: []
		};

		const analyzeSentiment = vi.fn(async (): Promise<SentimentAnalysis> => validAnalysis());

		const { runSentimentPipeline } = await import('./pipeline');
		const result = await runSentimentPipeline(createMockAdmin(state), {
			sessionId: SESSION_ID,
			score: 150,
			state: 'hyped',
			now: NOW,
			analyzeSentiment,
			env: { dailyBudgetUsd: 5, circuitBreakerUsd: 20 }
		});

		expect(result).toBe('success');
		expect(state.insertedSummaries).toHaveLength(1);
		expect(state.insertedSummaries[0]).toMatchObject({
			session_id: SESSION_ID,
			summary: 'Chat erupting after clutch',
			suggested_action: 'Thank chat for the clutch moment.',
			sentiment: 'hyped',
			hype_score: 150,
			state: 'hyped'
		});
	});

	it('logs parse errors to sentiment_errors', async () => {
		const state: MockState = {
			lastSummaryAt: null,
			dailyTokens: [],
			messages: [{ content: 'Pog', author_user_id: '1', created_at: NOW.toISOString() }],
			users: [
				{
					kick_user_id: '1',
					username: 'fan1',
					is_broadcaster: false,
					is_moderator: false,
					is_vip: false,
					subscriber_tier: 0
				}
			],
			insertedSummaries: [],
			insertedErrors: []
		};

		const analyzeSentiment = vi.fn(async (): Promise<SentimentAnalysis> => ({
			ok: false,
			error: 'invalid_json',
			raw_response: 'broken'
		}));

		const { runSentimentPipeline } = await import('./pipeline');
		const result = await runSentimentPipeline(createMockAdmin(state), {
			sessionId: SESSION_ID,
			score: 150,
			state: 'hyped',
			now: NOW,
			analyzeSentiment,
			env: { dailyBudgetUsd: 5, circuitBreakerUsd: 20 }
		});

		expect(result).toBe('parse_error');
		expect(state.insertedErrors).toHaveLength(1);
		expect(state.insertedSummaries).toHaveLength(0);
	});
});
