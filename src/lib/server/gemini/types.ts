import type { HypeState } from '$lib/database.types';

export type SentimentLabel = 'positive' | 'negative' | 'neutral' | 'hyped' | 'angry';

export interface SentimentMessage {
	content: string;
	author: string;
	role: 'broadcaster' | 'moderator' | 'vip' | 'subscriber' | 'viewer';
	created_at: string;
}

export interface SentimentInput {
	session_id: string;
	messages: SentimentMessage[];
	stream_started_at: string;
	current_hype_score: number;
	current_state: HypeState;
}

export interface SentimentResult {
	ok: true;
	summary: string;
	suggested_action: string | null;
	sentiment: SentimentLabel;
	topics: string[];
	confidence: number;
	input_tokens?: number;
	output_tokens?: number;
	raw_response: string;
}

export interface SentimentError {
	ok: false;
	error: string;
	raw_response?: string;
}

export type SentimentAnalysis = SentimentResult | SentimentError;
