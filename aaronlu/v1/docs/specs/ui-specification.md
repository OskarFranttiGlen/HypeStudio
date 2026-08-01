# UI Specification

## Purpose

Define shared visual, interaction and accessibility rules for the Streamer and Audience experiences.

## Goals

- Make consensus states legible at a glance.
- Keep visual language consistent across surfaces.
- Communicate uncertainty without visual noise.

## Non-goals

- Prescribing a final CSS implementation.
- Creating a brand system unrelated to the product concept.

## Architecture

Shared UI components consume presentation state and emit user intents. State transitions, scoring and ranking are owned by the Community Consensus Engine and Decision Engine described in [System Architecture](architecture.md).

## Visual language

| Concept | Suggested treatment |
|---|---|
| Quiet | Neutral dark surface, low contrast motion |
| Emerging | Cool accent, small pulse |
| Building | Warm accent, increasing but bounded emphasis |
| Strong | Bright accent, clear evidence badge |
| Confirmed | Stable highlight, memory marker |
| Limitation | Muted warning, explanatory text |

Use colour with labels, icons or text; never use colour as the only state signal.

## Shared components

- `HypeMeter`: score, band, accessible label.
- `MomentCard`: timestamp, state, evidence, actions.
- `ConfidenceBadge`: plain-language confidence band.
- `ReasonList`: structured positive reasons and limitations.
- `Timeline`: stable ordered list with live updates.
- `Toast`: confirmation of user intent, never a business decision.

## Interaction rules

- Live updates should preserve focus and scroll position.
- New moments may animate once; repeated score changes should be subdued.
- User actions receive immediate local acknowledgement and later engine state.
- Destructive or irreversible actions are absent from the prototype.

## Accessibility

- Keyboard access for all actions.
- Visible focus indicator.
- Minimum readable contrast for text and state badges.
- Reduced-motion mode for pulses and transitions.
- Screen-reader labels state both value and confidence band.
- Time values are available in relative and absolute form.

## Responsive behaviour

- Streamer overlay prioritises compact horizontal layouts and glanceability.
- Audience companion prioritises single-column mobile layouts.
- Timeline cards collapse evidence details behind an accessible disclosure control.

## Design rationale

The same state vocabulary across both products reinforces one shared truth: a moment is not “hype” because one screen says so; it is represented consistently as the engine’s confidence changes.

## Future extensions

- Theme tokens for streamer customisation.
- Localisation of confidence language.
- User testing with colour-vision and screen-reader users.
