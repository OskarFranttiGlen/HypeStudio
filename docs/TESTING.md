# Testing Strategy

Hype Studio uses Red → Green → Refactor. Tests describe observable behavior,
not implementation details.

## Commands

```bash
npm run test:watch      # TDD loop
npm run test            # Vitest once
npm run test:coverage   # enforced domain coverage
npm run validate        # full local/CI quality gate
```

## Placement

- `src/lib/foo.test.ts`: pure domain and utility tests.
- `src/lib/Foo.test.ts`: Svelte Testing Library component tests.
- Supabase integration tests must use local Supabase or an isolated test project.

## Coverage

Pure TypeScript domain modules under `src/lib/` must maintain:

- 80% statements, lines, and functions
- 75% branches

Server clients and generated/integration boundaries are excluded from the unit
coverage gate and tested at their appropriate integration level.

## Test Doubles

Mock only external boundaries: KICK, Supabase, Gemini, clocks, randomness, and
browser APIs. Never call production services from automated tests. Prefer small
inline builders over large shared fixtures.

## Manual QA

User-visible work includes a PR checklist covering the happy path, one failure
or empty state, mobile layout, keyboard navigation, and visible focus.
