# 🐾 Hype Studio

> A real-time stream companion for KICK streamers. Turns chaotic chat activity into a living visual character on-stream while giving streamers pinpoint analytics on when the stream was most "clippable."

---

## 🎯 The Core Concept

**Hype Studio** is a real-time stream companion for KICK streamers. It turns chaotic chat activity into a living visual character on-stream while giving streamers pinpoint analytics on when the stream was most "clippable."

## 🔑 Key Features

### 1. On-Stream Hype Pet (Dynamic Overlay)

- **Real-time Visuals:** An 8-bit retro companion sprite on the streamer's overlay (or KICK UI) that reacts instantly to chat sentiment and volume.
- **4 Dynamic States:**
  - **Idle:** Low chat activity / sleeping.
  - **Active:** Normal conversation / waving.
  - **Hyped:** High engagement / wearing sunglasses, hearts.
  - **Feral:** Massive hype spikes / flaming rage, peak hype energy.

### 2. Weighted Hype Metric Engine

- Doesn't rely solely on raw chat velocity.
- Weights user interactions based on community value—giving higher influence to moderators, subscribers, and loyal long-time chatters.

### 3. AI Sentiment Analysis (Gemini Integration)

- **Model:** Powered by **Gemini 2.5 Flash Lite** for lightning-fast, cost-effective async evaluation.
- **Contextual Summaries:** Runs periodically during hype spikes to analyze chat logs and explain _why_ the chat is reacting (e.g., _"Chat is reacting to a clutches play in Round 5"_).

### 4. Streamer Dashboard & Clip-ability Timestamps

- **Post-Stream / Live Analytics:** Provides streamers with exact timestamps corresponding to high hype peaks.
- **Clip Suggestions:** Eliminates the need to scrub through hours of VODs by automatically highlighting prime moments for social clips.

## 🏗️ Technical Stack

- **Frontend / Overlay:** SvelteKit
- **Database & Realtime Engine:** Supabase (Postgres + Realtime Broadcasts)
- **AI Engine:** Gemini 2.5 Flash Lite (via Supabase Edge Functions)
- **Authentication:** Kick OAuth 2.1 (Custom Provider)

## 🖼️ Overlay Delivery Mechanism (OBS Integration)

### Streamer Setup

The overlay is delivered via a dedicated, transparent web route (`/overlay/[userId]`) added directly as an **OBS Browser Source**. The URL uses your stable Supabase auth user id (copy from **Dashboard → Settings → Overlay**):

```
https://hypestudio.vercel.app/overlay/YOUR-AUTH-USER-UUID?pos=br&scale=1&opacity=1
```

### Setup Steps:

1. Under **Sources** in OBS / Streamlabs, add a new **Browser Source**.
2. Paste the unique dynamic overlay URL.
3. Set dimensions (e.g., `800x600`).
4. Supabase Realtime delivers state changes (`idle`, `active`, `hyped`, `feral`) to the browser source via WebSockets with $<100\text{ms}$ latency.

## 📂 Project Structure

```
HypeStudio/
├── docs/                   # Architecture, ADRs, feature specs
├── src/
│   ├── lib/                # Shared components, stores, utils
│   │   ├── components/     # UI components (pet sprite, dashboard widgets)
│   │   ├── server/         # Server-only modules (Supabase clients, AI)
│   │   ├── stores/         # Svelte stores (hype state, session)
│   │   └── utils/           # Pure helpers (hype scoring, weighting)
│   ├── routes/
│   │   ├── overlay/[userId]/     # Transparent OBS browser source
│   │   ├── dashboard/      # Streamer analytics dashboard
│   │   ├── auth/            # Kick OAuth 2.1 callback + handlers
│   │   └── api/             # SvelteKit endpoints (webhooks, AI triggers)
│   └── app.html
├── supabase/               # Migrations, edge functions, config
└── static/                 # Sprite assets, favicon
```

## 🚀 Getting Started

```bash
npm install
cp .env.example .env   # fill PUBLIC_SUPABASE_URL + PUBLIC_SUPABASE_ANON_KEY + Kick OAuth
npm run dev -- --open
```

**Judge / demo walkthrough:** see **[DEMO.md](DEMO.md)** — overlay copy, `/admin` simulate (direct state + real-engine chat simulator), live chat checklist.

Production: **https://hypestudio.vercel.app**

TDD loop and quality gates:

```bash
npm run test:watch      # red → green → refactor
npm run validate        # format, lint, types, coverage, build
```

## 📚 Documentation

- **[Demo script (judges)](DEMO.md)**
- [Architecture Overview](docs/ARCHITECTURE.md)
- [Hype Metric Engine](docs/HYPE_ENGINE.md)
- [Overlay Realtime Protocol](docs/OVERLAY_PROTOCOL.md)
- [Gemini Sentiment Pipeline](docs/SENTIMENT_PIPELINE.md)
- [Kick OAuth 2.1 Integration](docs/KICK_OAUTH.md)
- [Database Schema](docs/DATABASE.md)
- [Design Tokens & UI Kit](docs/DESIGN_TOKENS.md)
- [Testing Strategy](docs/TESTING.md)
- [Roadmap](docs/ROADMAP.md)

## 🎨 Visual Identity

KICK has no public UI kit. We match the brand using **Tailwind + shadcn-svelte** styled with KICK design tokens (`#53FC18` accent on `#0B0E0F` dark). Retro 8-bit pixel fonts (`Press Start 2P`, `Silkscreen`) load via Google Fonts for the pet overlay and accents. See [Design Tokens](docs/DESIGN_TOKENS.md).

## 📜 License

Private / TBD.
