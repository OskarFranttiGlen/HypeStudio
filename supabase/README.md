# Supabase

Migrations, edge functions, and config for the Hype Studio backend.

## Migrations

Apply locally:

```bash
npm run supabase:start
npm run supabase:reset
```

Push to remote:

```bash
npm run supabase:push
```

Key tables: `users`, `channels`, `sessions`, `messages`, `hype_scores`, `hype_states`.

Migration `0004_auth_bridge.sql` links `channels.auth_user_id` → `auth.users` and fixes RLS ownership checks.

## Chat ingest

1. Streamer signs in with Kick (`custom:kick`, scopes include `events:subscribe`).
2. Callback provisions `users` + `channels`, subscribes to `chat.message.sent`, starts session if live.
3. Kick POSTs webhooks to **`/api/webhooks/kick`** (SvelteKit) or deploy **`functions/chat-ingest`** as a public proxy.
4. Ingest upserts chat authors, stores `messages`, recomputes weighted hype score, upserts `hype_states` (Realtime).

Duplicate chat messages are skipped via partial unique index `idx_messages_session_kick_message_id` (migration `0006_message_dedup.sql`).

`livestream.status.updated` webhooks auto-start/end sessions when subscribed alongside `chat.message.sent`.

For local dev, expose the app with Cloudflare Tunnel/ngrok and set the Kick developer webhook URL. Signatures are verified against Kick's RSA public key (`https://api.kick.com/public/v1/public-key`); no shared secret is involved.

## Edge functions

- `chat-ingest/` — forwards webhook payloads to the SvelteKit ingest route (uses service role env on Supabase).

`sentiment-analyze/` — planned (Gemini on hype spikes).
