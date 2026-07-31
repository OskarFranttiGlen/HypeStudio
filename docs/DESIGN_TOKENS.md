# Design Tokens & UI Kit

## Easygo / KICK UI Kit Status

**No official public or open-source UI kit** is distributed by Easygo / KICK. Internal teams use React, Go, and SvelteKit with internal atomic component practices — none of these are publicly available for hackathons.

## Matching KICK's Visual Identity

Standard KICK hackathon approach: **Tailwind CSS + Shadcn** (SvelteKit or React) styled with KICK brand design tokens. Using Shadcn with `#53FC18` accents and dark mode produces a UI visually identical to KICK's native dashboard.

## Component Library Choice

**SvelteKit path (this project):** `shadcn-svelte` — Svelte 5 native, copy-paste components, Tailwind v4 compatible.

> Alternative: Skeleton UI. We pick shadcn-svelte for parity with the React-side KICK hackathon ecosystem.

## KICK Color Palette

Brand tokens. Defined as CSS custom properties in `src/app.css` and mirrored in Tailwind theme extension.

```css
:root {
	--kick-green: #53fc18; /* signature accent green */
	--kick-dark-bg: #0b0e0f; /* primary dark background */
	--kick-card-bg: #191b1f; /* secondary surface / card background */
	--kick-text-gray: #a1a8b3; /* muted text color */
}
```

| Token              | Hex       | Usage                              |
| ------------------ | --------- | ---------------------------------- |
| `--kick-green`     | `#53FC18` | Primary accent, CTAs, active state |
| `--kick-dark-bg`   | `#0B0E0F` | App background                     |
| `--kick-card-bg`   | `#191B1F` | Cards, panels, modals              |
| `--kick-text-gray` | `#A1A8B3` | Secondary text, captions           |

Derived (used by Shadcn theme mapping):

| Token                  | Value     | Notes                |
| ---------------------- | --------- | -------------------- |
| `--background`         | `#0B0E0F` | → `--kick-dark-bg`   |
| `--foreground`         | `#F4F4F5` | Primary text         |
| `--card`               | `#191B1F` | → `--kick-card-bg`   |
| `--card-foreground`    | `#F4F4F5` |                      |
| `--primary`            | `#53FC18` | → `--kick-green`     |
| `--primary-foreground` | `#0B0E0F` | Dark text on green   |
| `--muted-foreground`   | `#A1A8B3` | → `--kick-text-gray` |
| `--border`             | `#27272A` | Subtle dividers      |
| `--ring`               | `#53FC18` | Focus ring           |

## Typography

Pixel fonts load via Google Fonts in `src/app.html` (dashboard/landing only; overlay opts in via `?fonts=true`).

| Token / font   | Use case                                                                 |
| -------------- | ------------------------------------------------------------------------ |
| `--font-sans`  | **Default** — dashboard, settings, profile, auth, landing body, forms    |
| `--font-pixel` | Overlay hype bar/toast, logo wordmark image alt text, rare retro accents |
| `--font-silk`  | Overlay state chip labels (secondary retro accent)                       |

**Policy:** Match KICK developer settings — clean modern sans-serif for app UI; neon green accents on near-black; white primary text, gray secondary. Pixel type is **not** used for nav, cards, buttons, tables, or body copy.

Body / dashboard UI uses `--font-sans` (system stack). Pixel fonts are reserved for the pet overlay and brand mark only.

## Tailwind Integration (when installed)

`tailwind.config` theme extension (planned, Phase 0 finalization):

```ts
import type { Config } from 'tailwindcss';

export default {
	theme: {
		extend: {
			colors: {
				kick: {
					green: '#53FC18',
					'dark-bg': '#0B0E0F',
					'card-bg': '#191B1F',
					'text-gray': '#A1A8B3'
				}
			},
			fontFamily: {
				pixel: ['"Press Start 2P"', 'monospace'],
				silk: ['Silkscreen', 'monospace']
			}
		}
	}
} satisfies Config;
```

Usage: `bg-kick-green`, `text-kick-text-gray`, `font-pixel`, `font-silk`.

## Overlay-Specific Rules

- Overlay route (`/overlay/[sessionId]`) MUST NOT load Google Fonts by default — bundle budget < 50kb gzipped, first paint < 500ms.
- Pixel fonts in overlay are opt-in via `?fonts=true` query param (streamer choice). Default: system monospace.
- Dashboard/landing load pixel fonts for overlay preview accents only; app chrome uses `--font-sans`.

## Reference

- shadcn-svelte: https://www.shadcn-svelte.com
- Skeleton UI (alternative): https://www.skeleton.dev
- KICK brand green confirmed via KICK marketing assets / public site.
