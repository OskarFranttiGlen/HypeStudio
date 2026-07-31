# Hype Studio — Judge Demo Script

Production app: **https://hypestudio.vercel.app**

Use this 3-minute walkthrough when presenting or when judges explore the repo without you in the room.

---

## Before you start (once)

- [ ] Production: `AUTH_BYPASS=false` on Vercel
- [ ] Supabase migrations applied (`0009` table grants, `0010` simulate hold, `0011` suggested actions)
- [ ] `GEMINI_API_KEY` set on Vercel (Chat insights + suggested actions on hyped/feral spikes)
- [ ] Your Supabase auth UUID is in `ADMIN_USER_IDS`
- [ ] Kick Developer Portal webhook URL: `https://hypestudio.vercel.app/api/webhooks/kick`
- [ ] Sign in with Kick once so `channels.webhook_subscription_id` is set (check dashboard header: **Webhooks ✓**)

---

## Demo flow (~3 min)

### 1. Landing (30s)

Open `/` — animated pet cycles **idle → active → hyped → feral**.

**Say:** “Raw chat velocity is noisy. Hype Studio weights mods, subs, and loyal chatters, then drives a live OBS pet plus clip timestamps.”

### 2. Sign in (30s)

Click **Sign in with Kick** → dashboard.

**Say:** “Custom Kick OAuth — Kick isn’t standard OIDC, so we host a UserInfo shim and subscribe to chat webhooks on first login.”

If OAuth fails in the room, skip to step 4 and use `/admin` (deterministic fallback).

### 3. Overlay setup (30s)

1. **Dashboard → Settings → Overlay**
2. Follow the **OBS setup checklist** (URL copy, 800×800 Browser Source, cache refresh, transparency tips)
3. Copy overlay URL (`/overlay/[your-auth-user-id]`)
4. Open URL in a **second browser window** (OBS Browser Source preview)

**Say:** “Stable per-streamer URL. Supabase Realtime pushes state in under 100ms; 5s poll backup if Realtime drops.”

### 4. Drive the pet (60s) — `/admin`

1. Go to **`/admin`**
2. Select your streamer (username or auth UUID)

Two cards are available:

- **Simulate hype** — sets `hype_states` directly with a 10-minute hold pin. Click **Simulate** for each state: **idle → active → hyped → feral**. Best for a quick “jump to feral” beat.
- **Simulate chat (real engine)** — the demo-friendly path that exercises the **actual** weighted engine with mock Kick chat (no live API needed):
  1. Pick a **scenario**: `calm` / `active` / `hyped` / `feral` (each tuned to cross its threshold via role-weighted senders).
  2. Set **messages per wave** (5–50) and hit **Send hype wave**, **or**
  3. Hit **Start live chat** — waves drip on an interval so the overlay **climbs live** as mock chat accumulates in the 30s scoring window.

Watch the **second window overlay** and **Dashboard → Overview** update together.
The **8-bit hype bar** under the pet fills as score climbs toward feral. Toggle it in Settings → Overlay; the existing OBS source updates within about 5 seconds after Save.

**Say:** “The chat simulator injects mock Kick messages through the real weighted engine — mods, subs, and founders count more — so the overlay reacts exactly as it would to live chat, no Kick API needed on the day.”

### 5. Analytics & Studio (30s)

After simulating (with an active session):

- **Overview** — live score chart + **Chat insights** (Gemini summary + **Try:** suggested action on hyped/feral spikes)
- **Analytics** — peaks, stats, session history (real data only; empty until you have sessions)
- **Studio** — clip suggestions from hype peaks (export timestamps for editors)

**Say:** “Clip suggestions come from local hype maxima — no scrubbing VODs for spikes.”

### 6. Optional — live chat

If webhooks are connected and you’re live on Kick, chat on stream. Messages land in `messages`, recompute hype, overlay updates within ~1s.

---

## Architecture talking points

| Topic                 | Where in code                                                           |
| --------------------- | ----------------------------------------------------------------------- |
| Weighted hype engine  | `src/lib/hype-engine/score.ts`, `docs/HYPE_ENGINE.md`                   |
| Chat ingest           | `src/routes/api/webhooks/kick`, `src/lib/server/chat-ingest.ts`         |
| Admin chat simulator  | `src/lib/server/admin-mock-chat.ts`, `/api/admin/simulate-chat`         |
| Overlay Realtime      | `src/lib/overlay/overlay-sync.ts`, `src/lib/overlay/realtime.ts`        |
| Gemini on spikes only | `src/lib/server/sentiment/pipeline.ts` (also runs after admin chat sim) |
| Pet crossfade         | `src/lib/components/overlay/OverlayPet.svelte`                          |
| Tests + CI            | `npm run validate`, `.github/workflows/ci.yml`                          |

---

## Troubleshooting

| Symptom                                       | Fix                                                                                                                                                                                                                                 |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Admin simulate → `database_permission_denied` | Run migration `0009_table_grants.sql` on Supabase                                                                                                                                                                                   |
| Chat simulator state doesn’t change           | A prior direct **Simulate hype** set a 10-min hold. Each chat wave clears it, but if you mixed both, send another wave or pick `calm` then your scenario                                                                            |
| Overlay changed once in OBS, then frozen      | **OBS cached an old bundle.** Right-click the browser source → **Refresh cache of current page** (or remove + re-add the source). Verify freshness by loading the URL with `?debug=1` — the build hash must match the latest deploy |
| Overlay stuck on idle                         | Re-simulate from `/admin`; check second window URL matches your user id                                                                                                                                                             |
| **Webhooks ✗** in header                      | Set Kick portal URL; re-sign-in with `events:subscribe` scope                                                                                                                                                                       |
| Analytics empty                               | Expected with no session — run `/admin` simulate or start a session                                                                                                                                                                 |
| Chat insights empty after sim                 | Use `hyped` or `feral` scenario (spike trigger); ensure `GEMINI_API_KEY` is set; insights appear ~3s after pet hits spike tier                                                                                                      |
| Pet doesn’t decay between messages            | Deploy hype-tick cron: `./scripts/deploy-hype-tick-cron.sh`                                                                                                                                                                         |

### OBS browser source checklist

- **Shutdown source when not visible**: leave **off** (page stays alive across scene switches)
- **Refresh browser when scene becomes active**: turn **on** if you switch scenes often
- Overlay URL: `https://hypestudio.vercel.app/overlay/YOUR-AUTH-USER-UUID` (copy from Settings → Overlay)
- Add `?debug=1` to see build hash + last update timestamp in the corner

---

## Local dev

```bash
npm install
cp .env.example .env   # fill Supabase + Kick keys; keep AUTH_BYPASS=false for prod-like demo
npm run dev -- --open
```

For UI-only local work (no OAuth): set `AUTH_BYPASS=true` in `.env` — **never on Vercel production**.
