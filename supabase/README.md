# Supabase

Migrations, edge functions, and config for the Hype Studio backend.

- `migrations/` — numbered SQL migrations (see `docs/DATABASE.md`)
- `functions/` — Deno edge functions:
  - `chat-ingest/` — receives KICK chat webhooks, computes hype_score
  - `sentiment-analyze/` — calls Gemini 2.5 Flash Lite on hype spikes

Not yet implemented. See `docs/ROADMAP.md`.
