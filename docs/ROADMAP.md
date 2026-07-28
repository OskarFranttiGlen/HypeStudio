# Roadmap

Project scaffolded. Feature work not yet started. Build in this order to keep vertical slices shippable.

## Phase 0 — Foundations ✅

- [x] SvelteKit + TS scaffold
- [x] Docs (architecture, hype engine, overlay protocol, sentiment, OAuth, DB, design tokens)
- [x] CLAUDE.md
- [x] KICK design tokens in `src/app.css` + pixel fonts in `app.html`
- [ ] Git init + initial commit
- [ ] `.env.example`
- [ ] Tailwind + shadcn-svelte install + theme mapping (kick-green → `--primary`)

## Phase 1 — Auth & Sessions

- [ ] Supabase project provisioned (local + remote)
- [ ] `0001_init.sql` migration (users, channels, sessions, auth_sessions)
- [ ] `hooks.server.ts` session lookup
- [ ] `/auth/login` + PKCE generation
- [ ] `/auth/callback` token exchange + session row insert
- [ ] `/auth/logout` revoke + cleanup
- [ ] KICK webhook subscription on first auth
- [ ] Dashboard landing page (gated, shows logged-in user)

## Phase 2 — Chat Ingest

- [ ] Edge function `chat-ingest` (Deno)
- [ ] KICK webhook signature verification
- [ ] `messages` insert + `users` upsert
- [ ] Weighted hype_score computation (rolling 30s window)
- [ ] `hype_states` upsert + Realtime broadcast

## Phase 3 — Overlay

- [ ] `/overlay/[sessionId]` route, transparent body
- [ ] Supabase Realtime subscription (`hype:<sessionId>`)
- [ ] 4-state sprite (placeholder SVGs first)
- [ ] CSS transitions between states
- [ ] Reconnect with exponential backoff
- [ ] Query params: `pos`, `scale`, `caption`, `bg`
- [ ] Bundle size budget < 50kb gzipped

## Phase 4 — Sentiment Pipeline

- [ ] Edge function `sentiment-analyze`
- [ ] Spike detection trigger (pg_cron or direct invoke)
- [ ] Gemini 2.5 Flash Lite client
- [ ] JSON parse + `sentiment_summaries` insert
- [ ] Cost controls (60s debounce, 200 msg cap, daily budget)
- [ ] `sentiment_errors` logging
- [ ] Live caption toggle in overlay (off by default)

## Phase 5 — Dashboard Analytics

- [ ] Live hype chart (Realtime subscription)
- [ ] Post-stream timeline view (per-minute clip_score)
- [ ] Peak markers + click → VOD timestamp link
- [ ] Sentiment summary feed (timeline)
- [ ] Cost view (token usage per session)
- [ ] Settings: hype_config tuning per session

## Phase 6 — Hardening

- [ ] Adaptive thresholds (P40/P80/P97, 5min recompute)
- [ ] Token encryption at rest (AES-256-GCM)
- [ ] Rate-limiting on Realtime subscriptions
- [ ] Security event monitoring dashboard
- [ ] Observability: structured logs, error tracking (Sentry or similar)
- [ ] Load test: 1k msg/s sustained ingest

## Phase 7 — Polish

- [ ] Real 8-bit sprite art (replace placeholders)
- [ ] Accessory animations (sunglasses, hearts, flames)
- [ ] Onboarding wizard for new streamers
- [ ] "Add to OBS" copy-to-clipboard with one-click URL
- [ ] Marketing landing page (`/`)

## Out of Scope (for now)

- Multi-platform support (Twitch, YouTube)
- Mobile app
- Paid tiers / billing
- Public API for third parties
- Real-time chat moderation tooling
