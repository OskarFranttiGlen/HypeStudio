# Product Specification

## Purpose

Define the product behaviour and boundaries for Hype Studio, a Hype Tracker stream companion overlay.

## Goals

- Help streamers see which live moments the community considers memorable.
- Let viewers stamp and validate moments with low-friction participation.
- Convert distributed reactions into a ranked, explainable memory timeline.
- Demonstrate real-time value with simulated events before backend integration.

## Non-goals

- Analysing video or audio content.
- Measuring viewer quality by raw message volume, follower count or spending.
- Replacing a streamer’s moderation or chat platform.
- Automatically publishing clips without a review step.
- Building a production authentication, storage or streaming integration in the prototype.

## Architecture

The product is implemented as two presentation clients powered by the shared Community Consensus Engine. See [System Architecture](architecture.md) for the component boundary and [Consensus Engine](consensus-engine.md) for decision semantics.

## Users and jobs

### Streamer

“While I am live, show me which moments are becoming shared memories so I can acknowledge them and decide what to revisit.”

### Audience member

“When something feels worth remembering, let me mark it and see whether others felt the same.”

### Product/operator

“Make the system’s decisions understandable, testable and safe to evolve.”

## Core loop

```mermaid
flowchart LR
  A[Viewer notices a moment] --> B[Moment Stamp]
  B --> C[Independent reactions]
  C --> D[Event Fusion]
  D --> E[Signal extraction]
  E --> F[Consensus and confidence]
  F --> G[Timeline ranking]
  G --> H[Streamer overlay and audience memory]
  H --> I[Streamer acknowledges or reviews]
```

## Product surfaces

### Streamer Experience

- Hype Meter: current community momentum and confidence.
- Live Timeline: moments ordered by time and state.
- AI Companion: concise explanations and suggested next actions.
- Community Moment Detection: visible transition from emerging to confirmed.
- Best Moments: ranked candidates suitable for post-stream review.

### Audience Experience

- Moment Stamp: one deliberate action to mark “this matters”.
- Live Hype Pulse: current shared momentum without exposing private users.
- Community Confidence: understandable agreement indicator.
- Memory Timeline: moments the community has collectively retained.
- Shared Memories: confirmed moments with a reason and participation summary.

## Moment lifecycle

1. **Observed** — one or more raw events occur.
2. **Emerging** — signals suggest a possible meaningful moment.
3. **Building** — independent reactions continue and temporal coherence increases.
4. **Confirmed** — consensus and confidence pass product thresholds.
5. **Cooling** — reactions decline, but the moment remains visible.
6. **Archived** — the moment is retained for the post-stream memory set.

The lifecycle is monotonic for a single session: a confirmed moment may lose momentum, but it is not silently erased or re-labelled as never meaningful.

## Success criteria

- A first-time user can understand the value within one live moment.
- The overlay explains why a moment is highlighted within two seconds of confirmation.
- Independent participants are not double-counted as agreement.
- The demo remains usable when events are sparse, noisy or bursty.
- Every surfaced recommendation has a visible reason and confidence state.

## Product metrics for later validation

These are hypotheses, not prototype implementation requirements:

- Stamp-to-confirmation rate.
- Median time from first stamp to confirmed moment.
- Percentage of confirmed moments acknowledged by the streamer.
- Viewer return rate to shared memories.
- False-positive rate from streamer review.

## Design rationale

The product is intentionally centred on agreement. A large chat spike can represent confusion, spam or one highly active participant; therefore volume is only a supporting signal. A moment becomes memorable when multiple independent reactions align in time and meaning.

## Future extensions

- Clip creation and editing after streamer approval.
- Twitch, YouTube Live and other event adapters.
- Personalised audience memory views without changing public consensus.
- Cross-stream community memory collections.
- Moderation-aware weighting and abuse resistance.
