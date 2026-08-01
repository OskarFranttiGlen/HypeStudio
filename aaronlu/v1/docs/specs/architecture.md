# Hype Studio System Architecture

**Product:** Hype Studio  
**Capability:** Hype Tracker — Stream Companion Overlay  
**Status:** Architecture baseline  
**Current target:** Browser-only hackathon prototype with simulated events  
**Implementation style:** HTML, CSS and modern vanilla JavaScript  
**Core architectural principle:** Presentation clients consume decisions; they do not create business logic.

## 1. Purpose

This document defines the system architecture for Hype Studio. It describes the product boundary, logical components, event and data flow, runtime assumptions, module contracts, state ownership, reliability rules, security and privacy considerations, testing strategy and future production evolution.

Hype Studio listens to community reactions during a livestream and turns independent, time-aligned evidence into explainable shared memories. The architecture exists to ensure that the Streamer Overlay and Audience Companion use one consistent definition of hype, consensus, confidence and memory.

The current prototype has no backend and no external platform integration. All events are simulated in a browser. That constraint affects deployment, persistence and transport, but it must not erase important domain boundaries. The prototype therefore uses a small in-process event bus and modular ES6 components while retaining canonical event envelopes, stable IDs, versioned decisions and replaceable engine boundaries.

## 2. Goals

- Provide one authoritative reasoning path for Streamer and Audience surfaces.
- Keep raw events, derived signals, decisions and presentation state distinct.
- Make event fusion, consensus and confidence explainable.
- Allow simulated input to be replaced by live platform adapters.
- Make processing deterministic and replayable for hackathon scenarios.
- Support real-time updates without unstable or noisy UI behaviour.
- Preserve privacy by aggregating anonymous participation.
- Provide clear paths from prototype modules to future production services.
- Keep business logic outside presentation clients.

## 3. Non-goals

- Selecting a final cloud provider, database or message broker.
- Implementing live Twitch, YouTube or other platform adapters.
- Analysing stream video, audio or content semantics.
- Defining a production authentication or account system.
- Providing a complete moderation platform.
- Choosing a final machine-learning model or AI vendor.
- Designing the visual details of the Streamer or Audience interfaces.

## 4. Product Context

Livestreams produce a high volume of reactions, but volume alone does not identify a memorable moment. A large burst can come from one active participant, repeated automated activity or confusion. Hype Studio therefore asks whether independent members of the community collectively decided that a shared time window mattered.

The architecture separates three broad products:

1. **Streamer Experience** — a real-time overlay that shows current energy, candidate moments, explanations and review options.
2. **Audience Experience** — a companion where viewers stamp moments, observe confidence and browse shared memories.
3. **Community Consensus Engine** — the intelligence layer that fuses events, extracts signals, forms consensus and produces decisions.

The first two products are clients. The third owns business meaning.

## 5. Architectural Principles

### 5.1 Measure agreement, not activity

Event volume is a supporting signal. Independent participant breadth, temporal alignment, persistence and quality are required to interpret collective memory.

### 5.2 Preserve independence before aggregation

The system must deduplicate and cap participant contribution before it calculates consensus. One viewer may produce many events, but that does not create many independent voices.

### 5.3 Decisions are evidence-bearing records

A state change is not just a boolean or score. It includes reasons, limitations, confidence band, source moment, engine version and update time.

### 5.4 Clients are replaceable views

The Streamer and Audience clients render read models and dispatch intents. They do not calculate scores or transition state.

### 5.5 Events are canonical and append-only

Corrections and new interpretations are represented through new events or derived snapshots. Raw event history is not mutated by a presentation action.

### 5.6 Progressive confidence

The engine can move a candidate from insufficient to emerging, building, strong and confirmed. Historical confirmation is retained even when current live momentum cools.

### 5.7 Configuration is explicit

Weights, windows, rate limits and thresholds are named configuration values with versions. No component should hide business-critical numbers in presentation code.

### 5.8 Prototype simplicity with production-shaped boundaries

The prototype should be small enough to demo and inspect, but its interfaces should not make future adapters, persistence or replay impossible.

## 6. System Context

```mermaid
flowchart LR
  Stream[Livestream platform or simulator]
  Adapter[Source adapter]
  Engine[Community Consensus Engine]
  Streamer[Streamer Overlay]
  Audience[Audience Companion]
  FutureMedia[Future media and clip services]

  Stream --> Adapter --> Engine
  Audience --> Engine
  Engine --> Streamer
  Engine --> Audience
  Engine -. confirmed timestamps .-> FutureMedia
```

The source adapter maps platform-specific payloads into canonical events. The audience client also produces canonical events through the Moment Stamp boundary. The engine publishes derived read models to both presentation surfaces. Future media services may consume confirmed timestamps, but they do not become the source of community consensus.

## 7. Logical Architecture

```mermaid
flowchart TB
  Ingress[Canonical Event Ingress]
  Fusion[Event Fusion Engine]
  AntiSpam[Anti-spam Engine]
  Extraction[Signal Extraction]
  Hype[Hype Score Engine]
  Affinity[Community Affinity Engine]
  Consensus[Consensus Formation Engine]
  Confidence[Moment Confidence Engine]
  Timeline[Timeline Ranking Engine]
  Clip[Clip Confidence Engine]
  AI[AI Companion Decision Engine]
  State[Session and moment state store]
  Read[Presentation read models]
  Clients[Streamer and Audience clients]

  Ingress --> Fusion
  Fusion --> AntiSpam
  Fusion --> Extraction
  AntiSpam --> Extraction
  Extraction --> Hype
  Extraction --> Affinity
  Hype --> Consensus
  Affinity --> Consensus
  AntiSpam --> Consensus
  Consensus --> Confidence
  Confidence --> Timeline
  Timeline --> Clip
  Confidence --> AI
  Consensus --> State
  Confidence --> State
  Timeline --> Read
  Clip --> Read
  AI --> Read
  State --> Read
  Read --> Clients
```

### 7.1 Component responsibility summary

| Component | Owns | Does not own |
|---|---|---|
| Canonical Event Ingress | Envelope validation and idempotency boundary | Consensus or UI state |
| Event Fusion Engine | Time-window correlation and moment identity | Final memory decision |
| Anti-spam Engine | Quality annotations and contribution caps | Public accusations or moderation actions |
| Signal Extraction | Normalised evidence signals | Lifecycle transitions |
| Hype Score Engine | Current energy score | Confirmation decision |
| Community Affinity Engine | Breadth and alignment interpretation | Viewer identity display |
| Consensus Formation Engine | Lifecycle and consensus state | Rendering |
| Moment Confidence Engine | Evidence reliability band | Content quality judgement |
| Timeline Ranking Engine | Contextual ordering | Creating consensus |
| Clip Confidence Engine | Review suitability | Clip creation or publication |
| AI Companion Decision Engine | Constrained advice wording | Source-of-truth decisions |
| State Store | Current session and moment snapshots | Long-term production persistence in prototype |
| Read Model Builder | Client-facing projections | New domain decisions |
| Streamer/Audience Clients | Presentation and user intents | Business rules |

### 7.2 Why the components are separate

The product has several different meanings that should not be collapsed into one score. Hype tells a streamer that energy is rising. Affinity tells the system whether the reaction is broad. Consensus determines whether a community decision is forming. Confidence estimates the reliability of that evidence. Ranking decides what a particular view should show first. Separate components make these meanings testable, explainable and independently replaceable.

## 8. Runtime Architecture

### 8.1 Hackathon runtime

The prototype may run as one browser application with the following modules:

- `event-ingress`;
- `event-bus`;
- `event-fusion`;
- `signal-extraction`;
- `consensus-engine`;
- `decision-engine`;
- `session-state`;
- `read-models`;
- `streamer-ui`;
- `audience-ui`;
- `simulator`.

The event bus can be an in-process publish/subscribe abstraction. It should use named event topics and structured payloads even though there is no network transport.

### 8.2 Processing sequence

```mermaid
sequenceDiagram
  participant Sim as Simulator or adapter
  participant Bus as Event bus
  participant Ingress as Ingress
  participant Fusion as Fusion
  participant Signals as Signals
  participant Decisions as Consensus and decision engines
  participant Read as Read models
  participant UI as Clients

  Sim->>Bus: source event
  Bus->>Ingress: validate and deduplicate
  Ingress->>Fusion: canonical event
  Fusion->>Signals: updated moment window
  Signals->>Decisions: signal snapshot
  Decisions->>Read: decision and explanation
  Read-->>UI: presentation update
```

### 8.3 Future runtime evolution

The browser prototype can later evolve toward:

1. Platform adapters at the edge.
2. Durable event ingestion.
3. Stream processing workers for fusion and signals.
4. Versioned consensus services.
5. Read-model delivery through WebSocket or server-sent events.
6. Persistent session and memory storage.
7. Separate media and clip-review services.

The exact deployment topology is intentionally undecided. The domain contracts should remain stable while transport and infrastructure change.

## 9. Canonical Event Architecture

### 9.1 Event envelope

```json
{
  "eventId": "evt_01J123",
  "sessionId": "session_demo_01",
  "occurredAt": "2026-07-28T10:15:04.120Z",
  "sessionTimeMs": 184200,
  "receivedAt": "2026-07-28T10:15:04.180Z",
  "type": "moment.stamp",
  "participant": {
    "anonymousId": "viewer_42",
    "cohort": "audience"
  },
  "source": "simulator",
  "payload": {
    "targetTimeMs": 184200,
    "intensity": 0.8
  },
  "schemaVersion": 1
}
```

### 9.2 Required fields

- `eventId`: stable idempotency key.
- `sessionId`: processing and privacy boundary.
- `occurredAt`: source event time.
- `receivedAt`: processing arrival time.
- `type`: canonical event type.
- `source`: simulator or future adapter identifier.
- `schemaVersion`: payload compatibility marker.

`sessionTimeMs` is strongly recommended because it makes simulation, replay and UI timestamps deterministic. Participant identity is optional at the envelope level, but unknown identity must never increase independent-participant counts.

### 9.3 Event types

| Type | Producer | Architectural effect |
|---|---|---|
| `session.started` | Session controller | Opens state and eligibility context |
| `session.ended` | Session controller | Closes live processing and archives candidates |
| `viewer.joined` | Adapter or simulator | Updates eligible participant context |
| `viewer.left` | Adapter or simulator | Updates current eligibility |
| `chat.reaction` | Adapter or simulator | Adds reaction evidence |
| `moment.stamp` | Audience client | Adds deliberate memory-intent evidence |
| `streamer.acknowledged` | Streamer client | Adds review metadata only |

### 9.4 Event invariants

- Events are immutable.
- Duplicate IDs are idempotent.
- Unknown types are safely ignored or quarantined.
- Invalid timestamps are rejected or corrected with diagnostics.
- A client intent is not automatically a domain decision.
- Raw event payloads do not contain UI-specific properties.

## 10. Event Fusion and Moment Identity

### 10.1 Responsibility

Event Fusion converts raw events into stable moment windows. A `momentId` is created by the engine and becomes the shared identity used by the Streamer and Audience read models.

### 10.2 Window rules

1. Resolve an event’s session-relative target time.
2. Find an active compatible window.
3. Add the event to that window or create a new one.
4. Extend the window while aligned events arrive.
5. Merge nearby compatible windows when the configured gap permits.
6. Close or cool a window after inactivity while accepting bounded late events.

### 10.3 Why the engine owns moment identity

The audience does not know whether its stamp belongs to an existing candidate or a new one. If the client created IDs locally, the same physical moment could fragment across viewers. Engine-owned identity ensures that both surfaces refer to the same fused window.

## 11. Signal and Decision Architecture

### 11.1 Signal snapshot

```json
{
  "momentId": "moment_184200",
  "stampIndependence": 0.72,
  "reactionAlignment": 0.91,
  "momentum": 0.84,
  "diversity": 0.63,
  "persistence": 0.58,
  "signalQuality": 0.88,
  "noisePenalty": 0.07,
  "computedAt": "2026-07-28T10:15:12.000Z"
}
```

### 11.2 Hype Score

Hype is calculated from normalised signals and bounded to a product-readable range. It is a current-energy measure, not confirmation. The score is configuration-driven and should include the contributing signal snapshot for inspection.

### 11.3 Community Affinity

Affinity represents breadth, coverage when available, alignment, balance and reciprocity. It must account for whether evidence comes from independent participants and whether the eligible denominator is trustworthy.

### 11.4 Consensus

Consensus Formation evaluates whether the community’s evidence supports a lifecycle transition. It requires more than a high count and must consider quality, independence, alignment, persistence and concentration.

### 11.5 Confidence

Confidence estimates evidence reliability. It should use bands rather than uncalibrated percentages in the prototype. It can increase as independent sample size and persistence grow and decrease when data is incomplete or concentrated.

### 11.6 Why these outputs remain separate

The product must support useful divergence. High Hype with low Confidence means the session is active but evidence is concentrated or noisy. Moderate Hype with strong Confidence can mean a calm, broad community agreement. A confirmed memory can remain in history after live Hype cools. Separate outputs make these states expressible.

## 12. State Ownership

### 12.1 Domain state

Owned by engines:

- session lifecycle;
- fused moment windows;
- event contribution history;
- signal snapshots;
- Hype Score;
- Community Affinity;
- consensus lifecycle;
- confidence band;
- timeline ranking;
- clip confidence;
- structured reasons and limitations.

### 12.2 Presentation state

Owned by clients:

- expanded or collapsed cards;
- selected timeline view;
- current scroll position;
- keyboard focus;
- local animation state;
- local “submitted” feedback before engine update;
- local pause of visual updates.

### 12.3 Intent handling

Clients dispatch intents. The engine or session coordinator validates and converts valid intents into canonical events or read-only actions. For example, `streamer.acknowledged` becomes metadata associated with a moment; it must not be interpreted as an additional community participant.

## 13. Presentation Read Models

### 13.1 Streamer read model

The Streamer Overlay needs current Hype Meter, Featured Moment, timeline entries, AI Companion advice, Best Moments and acknowledgement state.

### 13.2 Audience read model

The Audience Companion needs Hype Pulse, active candidate, confidence language, viewer stamp status, Memory Timeline and Shared Memories. It should receive aggregate evidence rather than raw participant data.

### 13.3 Example shared moment projection

```json
{
  "momentId": "moment_184200",
  "timestampLabel": "03:04",
  "state": "building",
  "confidenceBand": "strong",
  "hypeScore": 82,
  "independentParticipants": 9,
  "reasons": [
    "9 independent viewers reacted within the same 8-second window",
    "Momentum increased across three intervals"
  ],
  "limitations": [
    "Eligible audience coverage is estimated"
  ],
  "streamerAcknowledged": false,
  "updateVersion": 14,
  "engineVersion": "prototype-1"
}
```

### 13.4 Projection rules

- Projections are derived, not authoritative input.
- Every entity has a stable ID and update version.
- A stale update cannot overwrite a newer projection.
- Client-specific copy can differ while state and reasons remain grounded in the same decision.
- Privacy filtering occurs before audience delivery.

## 14. Explainability Architecture

### 14.1 Decision record

Every meaningful engine decision should include:

- `momentId`;
- previous and new state when a transition occurred;
- confidence band;
- contributing signal summary;
- positive reasons;
- limitations or penalties;
- engine and configuration versions;
- update timestamp;
- relevant event counts or trace references.

### 14.2 Reason generation

The base reason set is deterministic and derived from structured signals. The AI Companion may turn those reasons into natural language, but it cannot invent unsupported evidence. If the AI layer is unavailable, deterministic templates are the fallback.

### 14.3 Why explanation is architectural

If explanations are written only in the UI, they can drift from the score and state. By generating structured reasons with the decision, the system can show the same evidence to operators, clients and future evaluation tooling.

## 15. Reliability and Failure Handling

### 15.1 Idempotency

Ingress maintains a set or index of processed event IDs for the active retention period. Reprocessing an event must not multiply participant contribution, extend a window incorrectly or trigger duplicate notifications.

### 15.2 Ordering

Events may arrive late. The engine uses occurrence time for fusion and received time for diagnostics. Bounded late events can update an open or cooling window. Events outside retention are rejected without rewriting archived state.

### 15.3 Partial failure

If AI Companion generation fails, the read model uses deterministic reason copy. If Clip Confidence fails, the memory and timeline remain available without a clip recommendation. If a non-essential signal is unavailable, confidence is reduced and a limitation is added.

### 15.4 Engine delay

Clients retain the last valid read model and show the age or delayed status when necessary. They must not display stale data as if it were current. Local user action acknowledgement may still be shown separately from engine state.

### 15.5 Browser constraints

The prototype should bound in-memory event history and compact old windows into snapshots. A long session must not grow the DOM or event list without limit. When a session ends, raw detail can be released after the final read model is produced.

### 15.6 Why graceful degradation

The product’s trust depends more on honest uncertainty than on always showing a bright result. Retaining the last valid decision and exposing limitations is better than silently fabricating a new state or crashing the experience.

## 16. Privacy and Security Architecture

### 16.1 Data minimisation

Only the participation context needed for session-scoped independence and quality should be retained in the prototype. Raw message content is not required by the consensus model and should not be copied into engine records.

### 16.2 Anonymous participant identity

Anonymous IDs are used to deduplicate within a session. They are not displayed in audience or streamer interfaces. Future production identity systems must define retention, deletion and access policies before using persistent identifiers.

### 16.3 Input trust

Platform adapters and clients are untrusted event sources. In production, ingress should validate signatures or adapter identity, enforce rate limits and prevent one client from claiming another participant.

### 16.4 Privacy-safe projections

Audience read models should use exact counts only when they do not expose sensitive small-group behaviour. Rounded counts or phrases such as “several independent viewers” may be preferable for small samples.

### 16.5 Why security is part of consensus

Manipulated events can create false agreement. Ingress validation and anti-spam quality annotations protect not only infrastructure but the meaning of a shared memory.

## 17. Anti-spam and Quality Boundaries

The Anti-spam Engine is a quality input, not a public accusation system. It detects duplicate IDs, repeated participation, excessive concentration, suspicious cadence and malformed timestamps. It emits annotations such as `clean`, `concentrated`, `duplicate_heavy` and `insufficient_metadata`.

The engine should cap contribution rather than overfit a complex fraud model in the prototype. A viewer’s repeated stamp can be recorded for diagnostics but cannot increase independent agreement within the same window. High activity from a concentrated group may still produce a visible candidate, but confidence and confirmation eligibility are limited.

## 18. Simulation and Replay Architecture

### 18.1 Simulator boundary

The simulator is an ingress adapter. It must produce canonical events and use the same validation, fusion and decision path as future live sources.

### 18.2 Required scenarios

- quiet stream;
- emerging moment;
- consensus build;
- confirmed memory;
- concentrated noise;
- cooling moment;
- competing moments;
- late and duplicate events.

### 18.3 Deterministic seed

Each scenario should have a stable name, event sequence or seed, expected lifecycle transitions and expected reason codes. The demo operator should be able to pause, resume, accelerate and replay a scenario.

### 18.4 Replay value

Replay fixtures make scoring changes reviewable. If a threshold changes, the team can compare old and new decisions against the same event history. This is the foundation for later calibration and offline evaluation.

## 19. Configuration Architecture

### 19.1 Configuration categories

- fusion windows and late-arrival tolerance;
- score weights;
- consensus thresholds;
- confidence sample-size rules;
- anti-spam cooldowns and contribution caps;
- ranking stability thresholds;
- simulator pacing;
- presentation coalescing intervals.

### 19.2 Versioning

Every decision record includes the engine and configuration versions. Changing a threshold or weight requires a version update and a note in the decision log. The UI should not duplicate these values.

### 19.3 Why configuration is explicit

Named configuration makes experiments explainable and prevents magic numbers from spreading across modules. It also allows a future community-specific profile without rewriting the event or presentation contracts.

## 20. Observability

### 20.1 Prototype diagnostics

Developer diagnostics should expose:

- accepted and rejected event counts;
- duplicate event count;
- active and cooling window count;
- state transition history;
- current engine and configuration versions;
- last read-model update;
- reason codes;
- simulator scenario and clock.

### 20.2 Future metrics

- event-to-window latency;
- first stamp to confirmation latency;
- confirmation rate;
- concentrated-activity rate;
- false-positive rate from streamer review;
- stale-read-model duration;
- client update frequency;
- AI fallback frequency.

### 20.3 Privacy boundary

Diagnostics may contain more detail than public read models, but they should still avoid unnecessary raw message content and should restrict anonymous participant data to what is needed for debugging.

## 21. Testing Strategy

### 21.1 Contract tests

Verify event envelopes, signal snapshots, decision records and read models contain required fields, valid ranges and versions.

### 21.2 Unit tests

Test idempotency, participant caps, window assignment, signal normalisation, score bounds, confidence bands and lifecycle transitions.

### 21.3 Scenario tests

Replay deterministic fixtures and assert the sequence of moment states, reasons, ranks and read-model updates.

### 21.4 Cross-client tests

Given the same read model, verify that Streamer and Audience clients show the same moment ID, lifecycle state and confidence band, with only surface-specific copy and actions differing.

### 21.5 Failure tests

Test duplicate events, late events, missing participant identity, missing audience denominator, malformed payloads, delayed updates and AI failure.

### 21.6 UI tests

Verify focus retention, scroll stability, reduced motion, keyboard access, responsive layouts and screen-reader announcements for meaningful state changes.

### 21.7 Why layered testing

The core product promise is a chain: event, window, signals, decision, explanation and presentation. Layered tests can identify which link failed and prevent visual polish from hiding an incorrect decision.

## 22. Deployment Evolution

### 22.1 Prototype deployment

The prototype can be static browser assets with a simulator. State is in memory and sessions reset on reload. This is acceptable because the goal is to prove the end-to-end interaction and architecture.

### 22.2 First production-shaped step

Introduce a session service and event gateway while keeping engine modules logically unchanged. Add server-sent updates or WebSocket delivery for read models. Persist raw events and decision snapshots for replay.

### 22.3 Scale-out direction

Separate event ingestion, fusion, scoring and read-model delivery when volume requires it. Partition by session ID to preserve ordering and isolate stream processing. Use durable storage for events and versioned configuration for decisions.

### 22.4 Media and clip services

Clip Confidence can publish review candidates to a media workflow after consensus has been decided. Media processing remains downstream and must not alter the original community decision without a new, explicit policy.

## 23. Architectural Decisions

### ADR-001: Community agreement is the primary signal

**Decision:** Independent community agreement is the primary product signal. Event volume is supporting evidence.

**Why:** The product promise is collective remembering. Activity alone can be spam, confusion or concentrated behaviour.

**Consequence:** Anonymous participant deduplication and anti-spam quality checks are fundamental requirements.

### ADR-002: Presentation clients do not contain business logic

**Decision:** Streamer and Audience clients render read models and dispatch intents.

**Why:** One product needs one definition of consensus and confidence.

**Consequence:** The prototype must retain explicit engine modules even inside one browser process.

### ADR-003: State transitions are explicit

**Decision:** Moments use named lifecycle states rather than exposing only a continuous score.

**Why:** State names create stable product language and testable UI behaviour.

**Consequence:** Enter and exit thresholds, historical confirmation and cooling semantics must be documented.

### ADR-004: Confidence is a band, not an uncalibrated percentage

**Decision:** The prototype exposes confidence bands with evidence and limitations.

**Why:** A percentage would imply calibration that does not yet exist.

**Consequence:** Future calibration can improve the model without changing the initial user contract.

### ADR-005: Simulator uses the canonical event path

**Decision:** Simulated events enter through the same ingress and fusion path as future live events.

**Why:** A UI-only demo shortcut would not validate the real architecture.

**Consequence:** Demo scenarios become regression fixtures and future adapters have a clear boundary.

## 24. Future Extensions

### Live platform adapters

Add adapters for supported streaming platforms behind the canonical ingress boundary. Document timestamp precision, viewer-presence limitations and source reliability for each adapter.

### Durable event log

Persist immutable events and snapshots so sessions can be replayed, audited and evaluated across engine versions.

### Calibrated scoring

Use streamer review and post-stream outcomes to tune weights, thresholds and confidence bands. Preserve structured reasons throughout the calibration process.

### ML-assisted signals

Introduce statistical or machine-learning models only at replaceable signal boundaries. A model may improve alignment or momentum estimation, but the consensus decision must remain inspectable.

### Privacy and governance

Add retention, deletion, consent, data-access and community configuration policies before introducing persistent identities or cross-session behaviour.

### Moderation integration

Expose safe quality signals to moderation tooling without making anti-spam classifications public by default.

### Multi-session memory

Support creator and community memory libraries with session provenance, historical ranking and explicit separation between personal and shared memories.

## Appendix A — Canonical Contracts

### A.1 Decision record

```json
{
  "momentId": "moment_184200",
  "sessionId": "session_demo_01",
  "previousState": "building",
  "state": "confirmed",
  "confidenceBand": "confirmed",
  "consensusScore": 0.88,
  "hypeScore": 91,
  "independentParticipants": 12,
  "reasons": [
    "12 independent viewers reacted within the same 8-second window",
    "Interest persisted across four intervals",
    "Reaction sources were not concentrated in one participant"
  ],
  "limitations": [],
  "engineVersion": "prototype-1",
  "configurationVersion": "demo-defaults-1",
  "updateVersion": 21,
  "updatedAt": "2026-07-28T10:15:18.000Z"
}
```

### A.2 Streamer intent

```json
{
  "intentId": "intent_01J456",
  "type": "streamer.acknowledged",
  "sessionId": "session_demo_01",
  "momentId": "moment_184200",
  "occurredAt": "2026-07-28T10:15:20.000Z",
  "source": "streamer-overlay",
  "schemaVersion": 1
}
```

### A.3 Audience intent

```json
{
  "intentId": "intent_01J789",
  "type": "moment.stamp",
  "sessionId": "session_demo_01",
  "targetTimeMs": 184200,
  "participant": {
    "anonymousId": "session-scoped"
  },
  "occurredAt": "2026-07-28T10:15:04.120Z",
  "source": "audience-companion",
  "schemaVersion": 1
}
```

## Appendix B — Configuration Catalogue

| Configuration | Purpose |
|---|---|
| `fusion.activeWindowMs` | Assign events to an active moment window |
| `fusion.mergeGapMs` | Merge adjacent compatible windows |
| `fusion.lateArrivalToleranceMs` | Accept bounded late events |
| `consensus.minimumIndependentParticipants` | Minimum breadth for strong consideration |
| `consensus.confirmationThreshold` | Evidence required for confirmed state |
| `confidence.minimumSampleSize` | Sample-size floor for high confidence |
| `antiSpam.participantCooldownMs` | Limit repeated stamps |
| `antiSpam.windowContributionCap` | Cap independent contribution per window |
| `ranking.rankChangeDelta` | Prevent unstable reorder behaviour |
| `presentation.coalescingIntervalMs` | Group frequent updates for clients |
| `demo.scenarioClockSpeed` | Control deterministic simulator pacing |

## Appendix C — Implementation Checklist

- [ ] Canonical event envelope is defined and validated.
- [ ] Duplicate event IDs are idempotent.
- [ ] Moment identity is created by Event Fusion.
- [ ] Participant independence is preserved before aggregation.
- [ ] Hype, affinity, consensus and confidence remain separate outputs.
- [ ] Every decision includes reasons, limitations and versions.
- [ ] Clients consume read models and dispatch intents only.
- [ ] Confirmed moments remain historical records after cooling.
- [ ] Audience projections do not expose participant IDs.
- [ ] Simulator scenarios use the canonical event path.
- [ ] Empty, noisy, delayed and late-event states are covered.
- [ ] Configuration is centralised and versioned.
- [ ] Cross-client state consistency is tested.
- [ ] Future production transport can replace the in-process bus.

