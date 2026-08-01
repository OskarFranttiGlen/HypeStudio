import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '$lib/database.types';
import type { SentimentItem } from '$lib/components/dashboard/mock-data';

function relativeTimeLabel(fromIso: string, now: Date): string {
	const deltaMs = now.getTime() - Date.parse(fromIso);
	const minutes = Math.max(1, Math.round(deltaMs / 60_000));
	if (minutes < 60) return `${minutes}m ago`;
	const hours = Math.round(minutes / 60);
	return `${hours}h ago`;
}

function toSentimentItem(
	row: Pick<
		Database['public']['Tables']['sentiment_summaries']['Row'],
		'id' | 'summary' | 'suggested_action' | 'sentiment' | 'topics' | 'created_at' | 'confidence'
	>,
	now: Date
): SentimentItem {
	const sentiment = row.sentiment as SentimentItem['sentiment'];
	return {
		id: row.id,
		time: relativeTimeLabel(row.created_at, now),
		sentiment:
			sentiment === 'hyped' ||
			sentiment === 'positive' ||
			sentiment === 'neutral' ||
			sentiment === 'angry'
				? sentiment
				: 'neutral',
		summary: row.summary,
		suggestedAction: row.suggested_action,
		topics: row.topics,
		confidence: row.confidence
	};
}

export async function loadRecentSentiments(
	supabase: SupabaseClient<Database>,
	sessionId: string,
	limit = 10
): Promise<SentimentItem[]> {
	const { data } = await supabase
		.from('sentiment_summaries')
		.select('id, summary, suggested_action, sentiment, topics, created_at, confidence')
		.eq('session_id', sessionId)
		.order('created_at', { ascending: false })
		.limit(limit);

	const now = new Date();
	return (data ?? []).map((row) => toSentimentItem(row, now));
}
