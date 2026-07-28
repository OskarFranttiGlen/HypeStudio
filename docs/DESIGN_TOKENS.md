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
  --kick-green: #53FC18;     /* signature accent green */
  --kick-dark-bg: #0B0E0F;   /* primary dark background */
  --kick-card-bg: #191B1F;   /* secondary surface / card background */
  --kick-text-gray: #A1A8B3; /* muted text color */
}
```

| Token             | Hex       | Usage                              |
|-------------------|-----------|------------------------------------|
| `--kick-green`    | `#53FC18` | Primary accent, CTAs, active state |
| `--kick-dark-bg`  | `#0B0E0F` | App background                     |
| `--kick-card-bg`  | `#191B1F` | Cards, panels, modals              |
| `--kick-text-gray`| `#A1A8B3` | Secondary text, captions            |

Derived (used by Shadcn theme mapping):

| Token                  | Value            | Notes                              |
|------------------------|------------------|------------------------------------|
| `--background`         | `#0B0E0F`        | → `--kick-dark-bg`                 |
| `--foreground`         | `#F4F4F5`        | Primary text                       |
| `--card`               | `#191B1F`        | → `--kick-card-bg`                 |
| `--card-foreground`    | `#F4F4F5`        |                                    |
| `--primary`            | `#53FC18`        | → `--kick-green`                   |
| `--primary-foreground` | `#0B0E0F`        | Dark text on green                 |
| `--muted-foreground`   | `#A1A8B3`        | → `--kick-text-gray`               |
| `--border`             | `#27272A`        | Subtle dividers                    |
| `--ring`               | `#53FC18`        | Focus ring                         |

## Retro / 8-Bit Typography (Hype Studio Theme)

Pixel fonts loaded via Google Fonts in `src/app.html`:

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Silkscreen:wght@400;700&display=swap"
  rel="stylesheet"
/>
```

| Font             | Use case                                   |
|------------------|--------------------------------------------|
| `Press Start 2P` | Overlay sprite captions, big hype numbers  |
| `Silkscreen`     | Body text in retro contexts, badges, tags  |

Body / dashboard UI uses the default Shadcn system stack — pixel fonts are reserved for the pet overlay and retro accents only, to preserve readability.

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
          'text-gray': '#A1A8B3',
        },
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', 'monospace'],
        silk: ['Silkscreen', 'monospace'],
      },
    },
  },
} satisfies Config;
```

Usage: `bg-kick-green`, `text-kick-text-gray`, `font-pixel`, `font-silk`.

## Overlay-Specific Rules

- Overlay route (`/overlay/[sessionId]`) MUST NOT load Google Fonts by default — bundle budget < 50kb gzipped, first paint < 500ms.
- Pixel fonts in overlay are opt-in via `?fonts=true` query param (streamer choice). Default: system monospace.
- Dashboard route loads pixel fonts normally.

## Reference

- shadcn-svelte: https://www.shadcn-svelte.com
- Skeleton UI (alternative): https://www.skeleton.dev
- KICK brand green confirmed via KICK marketing assets / public site.
