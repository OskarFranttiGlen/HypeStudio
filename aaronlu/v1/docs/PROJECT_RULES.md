# Hype Studio Project Constitution

**Project:** Hype Studio  
**Product:** Hype Tracker — Stream Companion Overlay  
**Status:** Mandatory engineering and product rules  
**Applies to:** Product decisions, architecture, algorithms, UI, documentation and implementation

This document is the constitutional baseline for Hype Studio. Every feature, refactor, design decision and AI-assisted change must be evaluated against these rules. If a proposed change conflicts with a rule, the conflict must be explicitly documented and approved before implementation.

## The 20 Rules

### Rule 1 — Every feature must support Community Consensus

Every feature must directly improve the community’s ability to identify, understand, contribute to or revisit shared memories. Features that only increase activity, decoration or individual popularity are out of scope unless they have a clear consensus-related purpose.

### Rule 2 — Measure agreement, not activity

Raw event volume, chat volume and interaction frequency are supporting signals only. The product’s primary question is whether independent community members collectively decided that a moment matters.

### Rule 3 — Preserve independent reactions before aggregation

The system must preserve enough anonymous participant context to distinguish independent reactions from repeated activity by the same participant. Aggregation must happen after deduplication and contribution limits are applied.

### Rule 4 — No component may duplicate business logic

Business rules must have one authoritative owner. Presentation clients, simulators, adapters and auxiliary tools must consume defined contracts rather than reimplement scoring, consensus, confidence or lifecycle transitions.

### Rule 5 — The Presentation Layer must never calculate scores

Streamer and Audience clients may display Hype Score, Affinity, Consensus and Confidence values, but they must never calculate, reinterpret or override those values. They render read models and dispatch intents.

### Rule 6 — Every algorithm must be explainable

Every algorithm that affects a user-visible decision must expose its inputs, meaningful contributing signals, limitations and version. A result that cannot be explained cannot be treated as a trustworthy product decision.

### Rule 7 — There must be no hidden AI decisions

AI may improve wording, summarisation or recommendations, but it must not silently decide whether a moment is memorable. AI output must be grounded in structured engine evidence, constrained by an explicit contract and replaceable by deterministic fallback behaviour.

### Rule 8 — Every UI state must be animated or visibly transitioned

Every meaningful UI state must have an intentional animation or visible transition so users can perceive change. Motion must be bounded, semantic and compatible with reduced-motion preferences; when motion is disabled, an equivalent static transition using labels, structure or icons is required. No important state may depend on colour alone.

### Rule 9 — Confidence must be progressive, not prematurely binary

The system must support insufficient, emerging, building, strong, confirmed, cooling and archived states where applicable. Early evidence must not be presented as certainty, and cooling live activity must not erase a historical confirmation.

### Rule 10 — Events are canonical, immutable and traceable

All source and user actions must enter through canonical event contracts. Events are append-only, idempotent by stable ID and traceable to the moment decisions they influence. Corrections are represented as new events or derived records.

### Rule 11 — The simulator must use the real event path

Simulated events must pass through the same ingress, fusion, signal and decision boundaries as future live platform events. A demo shortcut that bypasses the product architecture is not an acceptable substitute for a working scenario.

### Rule 12 — State ownership must be explicit

The Consensus Engine owns domain state such as scores, confidence, consensus and lifecycle. Clients own presentation state such as focus, scroll position, expanded cards and local animation. A client must never mutate domain state directly.

### Rule 13 — Every recommendation must include evidence

Any highlight, AI Companion message, Best Moment ranking or clip candidate must include a reason and, when relevant, a limitation. The product must never surface a recommendation as an unexplained badge or number.

### Rule 14 — Privacy is a product requirement

Use the minimum participant data required for independence, fairness and session operation. Viewer identities must not be exposed in public experiences, and the product must not create individual popularity rankings by default.

### Rule 15 — Anti-spam must protect consensus integrity

Repeated, concentrated or suspicious activity must not be allowed to masquerade as independent agreement. Anti-spam controls should be proportionate, explainable and neutral; unusual activity is evidence to assess, not an automatic public accusation.

### Rule 16 — Empty and uncertain states are first-class states

The product must behave honestly when evidence is sparse, delayed, incomplete, noisy or contradictory. It must be possible to show “not enough signal yet” without fabricating a highlight or treating the absence of consensus as a system failure.

### Rule 17 — Live updates must preserve user orientation

Real-time updates must not unexpectedly steal focus, reset scroll position, reorder content for insignificant changes or interrupt a user action. Update frequency may be coalesced at the presentation boundary while preserving meaningful transitions.

### Rule 18 — Configuration must be named and versioned

Weights, thresholds, windows, cooldowns, ranking limits and demo timings must be centralised in named configuration. A decision must identify the engine and configuration version that produced it. Magic numbers are prohibited in business logic and UI.

### Rule 19 — Design for future production deployment

Prototype choices may be lightweight, but contracts must not make future persistence, replay, observability, security or platform integration impossible. Every major component should be replaceable without changing the product’s core vocabulary.

### Rule 20 — Documentation is part of the system

Product intent, architecture, decisions, event semantics and user-facing terminology must be documented and kept consistent with implementation. A feature is not complete until its rationale, boundaries, failure states and future implications are clear.

## Applying the Constitution

Before merging a change, the author should be able to answer:

- Which rule or rules does this change support?
- Where is the authoritative business logic located?
- What evidence explains the resulting user-visible decision?
- Which state, error and empty behaviours are covered?
- How does the change preserve independent community reactions?
- Can the component be replaced or connected to a future production service?

If a change intentionally violates a rule, record the exception in an Architecture Decision Record with the reason, scope, owner and review condition. Temporary hackathon shortcuts must be marked as temporary rather than becoming undocumented precedent.
