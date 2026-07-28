# CLAUDE.md

Authoritative instructions for humans and AI agents working in Hype Studio.

## Project

Real-time KICK stream companion: reactive overlay pet, weighted hype scoring,
Gemini summaries, and clip timestamps. Product context lives in `README.md`.

## Stack

- SvelteKit 2, Svelte 5 runes mode, strict TypeScript
- Tailwind CSS v4 + shadcn-svelte foundation
- Supabase Auth, Postgres, Realtime, Edge Functions
- Gemini 2.5 Flash Lite; Kick OAuth provider `custom:kick`
- Vitest + Testing Library; npm

## Required Workflow: TDD

Use Red → Green → Refactor for every behavior change:

1. Add a failing test for observable behavior.
2. Confirm it fails for the expected reason.
3. Add the smallest implementation that passes.
4. Refactor while tests stay green.
5. Run `npm run validate` before handoff.

Bug fixes require regression tests. Never weaken assertions to pass a test.
Use unit tests for domain logic and Testing Library for components.

## Commands

```bash
npm run dev            # dev server
npm run test:watch     # TDD unit/component loop
npm run test           # unit/component tests once
npm run test:coverage  # coverage with enforced thresholds
npm run check          # Svelte + TypeScript
npm run lint           # ESLint
npm run validate       # format, lint, check, coverage, build
```

## Non-Negotiable Code Limits

- `.svelte` files: maximum 100 logical lines; ESLint enforces this.
- Begin extraction near 80 lines. Never compress formatting to evade the limit.
- Route components orchestrate; feature components live in
  `src/lib/components/<feature>/`.
- One responsibility per component. Move domain logic to pure `.ts` modules.
- No implicit or explicit `any`, `@ts-ignore`, disabled strict flags, or enums.
- Exported functions require return types. Validate untrusted input at runtime.

## Svelte Standards

- Runes only: `$props`, `$state`, `$derived`; avoid legacy syntax.
- Use `$state` only for reactive values and avoid `$effect` when derived state works.
- Use keyed `{#each}` blocks with stable domain keys.
- Use event properties (`onclick`), not legacy directives (`on:click`).
- Behavioral components require Testing Library tests using role/name queries.
- Use KICK tokens from `src/app.css`; preserve responsive mobile-first behavior.

## Architecture Boundaries

- `/overlay/[sessionId]`: public transparent OBS source; Realtime only, minimal bundle.
- `/dashboard/*`: authenticated streamer UI.
- `/auth/*`: Supabase/Kick OAuth flow.
- `/api/*`: webhooks and server endpoints.
- `src/lib/server/*`: server-only; never import into browser code.
- `supabase/`: migrations and Edge Functions.

## Repository Rules

- Never commit secrets. Use gitignored `.env`; keep `.env.example` current.
- Do not call live KICK, Gemini, or production Supabase from automated tests.
- Conventional commits; branches: `feat/*`, `fix/*`, `docs/*`.
- Read `.cursor/rules/` before implementation; rules are enforceable requirements.
