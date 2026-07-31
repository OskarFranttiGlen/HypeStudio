# Gemini Sentiment Pipeline

## Model

**Gemini 2.5 Flash Lite** — chosen for cost (~$0.075 / 1M input tokens) and low latency (~1–2s p50 for small prompts). Runs async; never blocks the realtime overlay path.

## Trigger

Edge function `sentiment-analyze` is invoked when:

1. Hype state transitions to `hyped` or `feral` AND
2. No sentiment summary has been written for this session in the last 60s (debounce).

Triggered via Postgres `pg_cron` poll (every 10s) checking `hype_states.last_spike_at`, OR via direct invocation from `chat-ingest` edge function on threshold cross. Final approach TBD in implementation.

## Input

Last N messages (default 50, max 200) from `messages` table for the session, ordered by `created_at desc`. Includes author role for context.

```ts
interface SentimentInput {
	session_id: string;
	messages: Array<{
		content: string;
		author: string;
		role: 'broadcaster' | 'moderator' | 'vip' | 'subscriber' | 'viewer';
		created_at: string;
	}>;
	stream_started_at: string;
	current_hype_score: number;
	current_state: HypeState;
}
```

## Prompt (system)

```
You are a hype analyst for a live KICK stream. Given recent chat messages and
current hype context, produce a concise summary of WHY the chat is reacting.

Output strictly as JSON:
{
  "summary": "<= 240 chars, present tense, no quotes, e.g. 'Chat erupting after a 1v5 clutch in Round 5'",
  "suggested_action": "<= 120 chars, imperative coaching for the streamer right now, e.g. 'Thank chat for the clutch play.'",
  "sentiment": "positive" | "negative" | "neutral" | "hyped" | "angry",
  "topics": ["<= 5 short tags"],
  "confidence": 0.0-1.0
}

Do not include any text outside the JSON object.
```

## Output Handling

- Parse JSON. On parse failure: log raw response to `sentiment_errors`, skip write.
- Write row to `sentiment_summaries`:
  ```sql
  INSERT INTO sentiment_summaries
    (session_id, summary, suggested_action, sentiment, topics, confidence, created_at, hype_score, state)
  VALUES (...)
  ```
- Dashboard **Chat insights** feed shows `summary` (why chat reacted) and `suggested_action` (coaching line for the streamer).
- Broadcast to Realtime channel `sentiment:<sessionId>` for live dashboard caption (optional, off by default for overlay).

## Cost Controls

- Hard cap: 1 call per 60s per session.
- Soft cap: 200 messages max per call (~3k tokens input).
- Daily project budget alert at $5; circuit breaker at $20 (pause pipeline, alert streamer via dashboard banner).
- Track token usage in `sentiment_summaries.input_tokens`, `output_tokens` for dashboard cost view.

## Failure Modes

| Failure                 | Action                                      |
| ----------------------- | ------------------------------------------- |
| Gemini 429 (rate limit) | Backoff 60s, skip cycle, resume next window |
| Gemini 5xx              | Retry once with 2s delay, then skip         |
| Parse error             | Log raw to `sentiment_errors`, skip write   |
| Empty messages window   | Skip call entirely (no spike, no summary)   |
| Edge function timeout   | 25s budget; abort + log if exceeded         |

## Future: Streaming Responses

Gemini supports streaming. Phase 2: stream summary token-by-token to dashboard for live "what's happening" ticker. Overlay stays non-streaming (caption toggle is post-completion only).
