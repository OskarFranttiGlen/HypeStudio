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

- `chat-ingest/` — forwards webhook payloads to the SvelteKit ingest route.
- `hype-tick/` — scheduled POST to `APP_URL/api/cron/hype-tick` (recompute hype + optional Gemini on spikes).

### Hype tick cadence

Live pet state uses **`hype_states`** Realtime (overlay + dashboard already subscribe).

1. Chat webhook inserts `messages` and recomputes hype immediately.
2. **`/api/cron/hype-tick`** recomputes all active sessions on a schedule so scores **decay** when chat quiets down (rolling window + recency weights).
3. Thresholds come from **`hype_config`** per session (synced when you save Settings → Levels / Engine).

Schedule options:

- **Vercel Cron** — `vercel.json` hits `/api/cron/hype-tick` every minute (`CRON_SECRET` required).
- **Supabase** — deploy `hype-tick`, schedule in Dashboard (e.g. every 1 min), set secrets: `APP_URL`, `CRON_SECRET` (same value as Vercel).

Sentiment (Gemini) still runs on hype **spikes** (`idle|active → hyped|feral`) via the existing SvelteKit pipeline triggered from the cron tick.
