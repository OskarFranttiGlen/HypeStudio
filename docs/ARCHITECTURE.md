# Architecture Overview

## High-Level Data Flow

```
┌─────────────┐   chat events    ┌──────────────────┐   broadcast   ┌──────────────────┐
│  KICK Chat  │ ───────────────▶ │  Supabase Edge   │ ────────────▶ │  /overlay/[id]    │
│  (webhook)  │                  │  Function: ingest│               │  (OBS browser src)│
└─────────────┘                  └────────┬─────────┘               └──────────────────┘
                                          │ writes                                          ▲
                                          ▼                                                 │ realtime
                                 ┌──────────────────┐                                       │ sub
                                 │   Postgres        │ ──────────────────────────────────────┘
                                 │  (messages,      │
                                 │   hype_scores)    │ ─── periodic ───┐
                                 └──────────────────┘                 │
                                          ▲                            ▼
                                          │                  ┌──────────────────┐
                                          │   writes summary │  Edge Function:  │
                                          ├──────────────────│  sentiment-analyze│
                                          │                  │  (Gemini 2.5 FL)  │
                                          │                  └──────────────────┘
                                          ▼
                                 ┌──────────────────┐
                                 │  /dashboard       │
                                 │  (streamer UI)     │
                                 └──────────────────┘
```

## Components

### 1. Chat Ingest (Edge Function: `chat-ingest`)

- Receives KICK chat webhooks (per-channel).
- Validates webhook signature.
- Inserts raw messages into `messages` table.
- Computes instantaneous hype delta, updates `hype_scores` rolling window.
- Broadcasts `hype_state` change via Supabase Realtime channel `hype:<sessionId>`.

### 2. Hype Metric Engine (Edge Function logic + Postgres)

- Rolling window (e.g., 30s) of weighted message score.
- User weight = `base_role_weight × tenure_multiplier × subscriber_boost`.
  - `base_role_weight`: moderator > VIP > subscriber > viewer
  - `tenure_multiplier`: log-scaled account age
  - `subscriber_boost`: tier multiplier
- State thresholds (per-session, adaptive):
  - `idle`: score < T1
  - `active`: T1 ≤ score < T2
  - `hyped`: T2 ≤ score < T3
  - `feral`: score ≥ T3

### 3. Sentiment Pipeline (Edge Function: `sentiment-analyze`)

- Triggered on hype spike (transition into `hyped` or `feral`).
- Pulls last N messages from `messages` table.
- Calls Gemini 2.5 Flash Lite with structured prompt → returns `{ sentiment, summary, topics[] }`.
- Writes row to `sentiment_summaries` with stream timestamp.
- Async / non-blocking; failure does not affect realtime overlay.

### 4. Overlay Route (`/overlay/[sessionId]`)

- Public, unauthenticated (sessionId is the unguessable secret).
- Transparent body, no scrollbars, fixed canvas (e.g., 800×600).
- Subscribes to Supabase Realtime channel `hype:<sessionId>`.
- Renders sprite for current state; CSS transitions between states.
- No polling. No DB reads. Realtime only — target <100ms latency.

### 5. Dashboard (`/dashboard`)

- Authenticated via Kick OAuth 2.1 session cookie.
- Live hype chart (Realtime subscription).
- Post-stream timeline with peak markers + clip-ability scores.
- Click peak → jump to VOD timestamp (KICK VOD link).

### 6. Auth (`/auth`)

- Kick OAuth 2.1 Authorization Code + PKCE.
- Callback at `/auth/callback` exchanges code for tokens.
- Stores refresh token (encrypted) in `auth_sessions` table; access token in HTTP-only session cookie.

### 7. Admin Simulate (`/admin`)

Admin-only route (gated by `ADMIN_USER_IDS`) for demoing the pipeline without live Kick chat. Two modes:

- **Direct simulate** (`POST /api/admin/simulate-hype`): bootstraps a channel + active session + hype config, then writes `hype_states` directly with a 10-minute `simulated_until` hold pin so the overlay/dashboard hold a chosen state. `recomputeSessionHype` respects the pin and won't overwrite it while active.
- **Chat simulate** (`POST /api/admin/simulate-chat`): the real-engine demo path. Generates a batch of mock Kick chat messages (`src/lib/server/admin-mock-chat.ts`) with role-weighted sender mixes (viewer / subscriber / moderator / founder) tuned to cross each threshold, clears any hold pin, bulk-inserts senders + messages, and runs the real `recomputeSessionHype`. The overlay reacts live via Realtime exactly as it would to live chat — no Kick API needed.

Both modes share `bootstrapSimSession` (channel + session + config) so the demo is self-contained.

## Realtime Channels

| Channel                 | Payload                     | Subscribers        |
| ----------------------- | --------------------------- | ------------------ |
| `hype:<sessionId>`      | `{ state, score, ts }`      | overlay, dashboard |
| `sentiment:<sessionId>` | `{ summary, topics, ts }`   | dashboard          |
| `chat:<sessionId>`      | raw message (for live view) | dashboard only     |

## Latency Budget

| Hop                           | Target      |
| ----------------------------- | ----------- |
| KICK webhook → ingest         | < 50ms      |
| Ingest → Postgres write       | < 20ms      |
| Postgres → Realtime broadcast | < 30ms      |
| Realtime → overlay render     | < 30ms      |
| **End-to-end**                | **< 100ms** |

## Failure Modes

- Gemini rate limit → skip sentiment cycle, log, resume next window.
- Supabase Realtime disconnect (overlay) → exponential backoff reconnect; show last known state.
- Webhook signature invalid → 401, log to `security_events`.
- Postgres write contention → queue in edge function memory, drain on next tick.
