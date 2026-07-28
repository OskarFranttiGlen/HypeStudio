# CLAUDE.md

Single Source of Truth for AI agents working in this repo. Keep this concise and authoritative.

## Project

**Hype Studio** — real-time stream companion for KICK streamers. See `README.md` for the full product concept.

## Stack

- **Framework:** SvelteKit 2.x (Svelte 5 runes mode, enforced in `vite.config.ts`)
- **Language:** TypeScript (strict)
- **UI:** Tailwind + shadcn-svelte (planned; see `docs/DESIGN_TOKENS.md`)
- **Fonts:** Press Start 2P + Silkscreen (Google Fonts, loaded in `app.html`) — retro accents / overlay only
- **Backend/Realtime:** Supabase (Postgres + Realtime Broadcasts)
- **AI:** Gemini 2.5 Flash Lite via Supabase Edge Functions (Deno runtime)
- **Auth:** Kick OAuth 2.1 custom provider
- **Package manager:** npm

## Commands

```bash
npm install            # install deps
npm run dev            # dev server (http://localhost:5173)
npm run build          # production build
npm run preview        # preview production build
npm run check          # svelte-check typecheck
npm run check:watch    # typecheck watch mode
```

## Architecture Boundaries

- `/overlay/[sessionId]` — transparent OBS browser source. MUST stay lightweight, no auth wall, reads state via Supabase Realtime subscription only.
- `/dashboard/*` — streamer-facing authenticated UI.
- `/auth/*` — Kick OAuth 2.1 callback + token exchange.
- `/api/*` — SvelteKit endpoints for webhooks (Kick chat events) and AI triggers.
- `src/lib/server/*` — server-only. Never import into client code.
- `src/lib/stores/*` — Svelte 5 rune-based stores (`$state`, `$derived`).
- `supabase/` — migrations (`supabase/migrations/*.sql`), edge functions (`supabase/functions/*`).

## Style

- Svelte 5 runes mode only. No legacy `let` reactivity, no `on:click` (use `onclick`).
- Prefer interfaces over types. No enums — use maps / union types.
- Functional components with TypeScript interfaces.
- Server components by default; mark client-only islands with `<script>` context if needed.
- Design tokens: KICK palette + Shadcn mapping live in `src/app.css` (`:root` vars). Pixel fonts via `app.html`. See `docs/DESIGN_TOKENS.md`.
- Tailwind + shadcn-svelte: install when UI work begins (Phase 0 finalization or Phase 1).

## Conventions

- Branch naming: `feat/<scope>`, `fix/<scope>`, `docs/<scope>`
- Commit messages: conventional commits (`feat:`, `fix:`, `docs:`, `chore:`)
- Never commit secrets. Use `.env.local` (gitignored) for local Supabase + Gemini keys.

## Current Status

Project scaffolded. **No features implemented yet.** See `docs/ROADMAP.md` for build order.
