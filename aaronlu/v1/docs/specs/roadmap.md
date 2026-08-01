# Roadmap and Architectural Decisions

## Purpose

Provide an implementation-neutral delivery sequence and record decisions that protect product consistency.

## Goals

- Keep the hackathon path demonstrable at every slice.
- Make future production work visible without overbuilding now.
- Preserve a clear decision trail.

## Non-goals

- Committing to dates or production infrastructure.
- Expanding scope beyond the community-memory loop.

## Architecture

The roadmap follows the architecture boundary: canonical events first, consensus second, presentation clients third. Each slice should remain demonstrable while preserving the separation described in [System Architecture](architecture.md).

## Delivery slices

### Slice 1 — Shared vocabulary

Canonical event types, lifecycle states, confidence bands and read-model terminology.

### Slice 2 — Simulated consensus loop

Simulated event ingress, event fusion, transparent scoring and live timeline updates.

### Slice 3 — Streamer proof

Hype Meter, moment cards, explainable AI Companion and Best Moments ranking.

### Slice 4 — Audience proof

Moment Stamp, Live Hype Pulse, confidence language and Shared Memories.

### Slice 5 — Demo hardening

Replayable scenarios, empty/noisy states, reduced motion, responsive layout and instrumentation for the demo narrative.

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| Audience activity is mistaken for consensus | Count independent participants separately from event volume |
| Demo feels arbitrary | Show reasons, thresholds and deterministic scenarios |
| UI clients drift in terminology | Centralise state vocabulary and read models |
| A burst overwhelms the timeline | Window, merge and rank moments rather than raw events |
| Prototype assumptions leak into production | Keep simulator behind ingress contract |

## ADR-001: Agreement is the primary product signal

**Status:** Accepted

**Decision:** Hype Studio must measure independent community agreement as the primary signal. Raw event volume is supporting evidence only.

**Rationale:** The product promise is collective remembering. Activity alone can be caused by spam, confusion or one highly active participant.

**Consequences:** Participant identity must be represented anonymously enough to deduplicate reactions. The UI must explain independence and confidence. Future anti-abuse controls are first-class extensions.

## ADR-002: Clients do not contain business logic

**Status:** Accepted

**Decision:** Streamer and Audience experiences consume presentation state and dispatch intents; they do not calculate consensus or lifecycle transitions.

**Rationale:** This keeps both products consistent and makes simulated inputs replaceable.

**Consequences:** Even the browser prototype needs explicit engine modules and stable output contracts.

## ADR-003: Confidence is progressive and explainable

**Status:** Accepted

**Decision:** The engine emits confidence bands and structured reasons rather than a binary verdict or opaque AI statement.

**Rationale:** Live signals arrive incrementally and are uncertain. Progressive confidence supports trust and graceful demo behaviour.

**Consequences:** Each decision stores contributing signals, limitations and an engine version.

## Design rationale

The roadmap sequences the smallest end-to-end proof first, then adds surfaces and hardening. This protects the core community-memory loop from being hidden behind infrastructure work.

## Future extensions

- Add ADRs for persistence, platform adapters, privacy and moderation when those scopes become active.
- Maintain a decision log whenever terminology or scoring semantics change.
