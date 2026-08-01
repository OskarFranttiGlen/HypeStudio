# Streamer Experience

## Purpose

Specify the real-time companion overlay used by a streamer during a live session.

## Goals

- Surface the community’s strongest shared signals without distracting from the stream.
- Explain why a moment is rising or confirmed.
- Let the streamer acknowledge and review candidate memories quickly.

## Non-goals

- Replacing the primary broadcast control room.
- Showing every raw event.
- Requiring the streamer to understand scoring internals.

## Architecture

The overlay subscribes to the presentation read model defined in [System Architecture](architecture.md). It sends only explicit intents such as `streamer.acknowledged`; the Consensus Engine remains the source of lifecycle state, confidence and ranking.

## Information hierarchy

1. Current community state: calm, building or peak.
2. Current strongest moment and confidence.
3. Timeline of recent moments.
4. AI Companion explanation and suggested action.
5. Best Moments review list.

## Overlay modules

### Hype Meter

Shows a bounded 0–100 momentum value with a confidence band and short label. The score is secondary to the label; “Building consensus” is more useful than an unexplained number.

### Live Timeline

Shows moment cards with timestamp, state, independent participant count, confidence and one reason. Cards transition in place to preserve spatial memory.

### AI Companion

Provides constrained recommendations such as “Acknowledge this moment” or “Keep watching”. It must cite engine evidence and clearly distinguish observation from suggestion.

### Best Moments

Ranks confirmed and strong candidates using confidence, consensus, persistence and streamer acknowledgement. Ranking is a read model, not a second scoring system.

## Primary streamer journey

```mermaid
journey
  title Streamer notices a community memory
  section Live
    Sees hype meter rise: 5: Streamer
    Opens moment card: 4: Streamer
    Reads evidence and confidence: 5: Streamer
    Acknowledges moment: 4: Streamer
  section Review
    Opens Best Moments: 4: Streamer
    Selects a candidate for later clipping: 3: Streamer
```

## States

- **Quiet:** no reliable emerging signal; avoid alarming animation.
- **Emerging:** subtle pulse and invitation to watch.
- **Building:** visible confidence increase with evidence.
- **Peak:** strongest current moment, accessible from the first screen.
- **Recovered:** signal cooled but remains available in the timeline.
- **No signal:** explicit empty state that does not imply failure.

## Design rationale

The overlay is glanceable first and inspectable second. The streamer is busy, so the first layer communicates state while the expanded card communicates rationale.

## Future extensions

- Keyboard shortcuts and OBS browser-source sizing presets.
- Streamer-controlled privacy and moderation filters.
- Clip review workflow with source timestamps.
