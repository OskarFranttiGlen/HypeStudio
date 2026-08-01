# Event Model

## Purpose

Define the canonical event vocabulary shared by simulators, future platform adapters and the consensus engine.

## Goals

- Make events immutable, traceable and replayable.
- Keep source-specific payloads behind adapter boundaries.
- Support idempotency and explainable aggregation.

## Non-goals

- Defining a production transport protocol.
- Storing personally identifiable information in the prototype.
- Encoding UI-specific properties in raw events.

## Architecture

Canonical events cross the ingress boundary and are consumed by Event Fusion, Signal Extraction and the Community Consensus Engine. Presentation clients receive derived read models rather than raw event streams.

## Canonical event envelope

```json
{
  "eventId": "evt_01J...",
  "sessionId": "session_demo_01",
  "occurredAt": "2026-07-28T10:15:04.120Z",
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

## Event types

| Type | Producer | Purpose |
|---|---|---|
| `session.started` | Session controller | Opens a stream session |
| `session.ended` | Session controller | Closes active processing |
| `chat.reaction` | Platform adapter or simulator | Represents a reaction associated with a time window |
| `moment.stamp` | Audience companion | Viewer deliberately marks a moment |
| `viewer.joined` | Platform adapter or simulator | Adds an eligible participant context |
| `viewer.left` | Platform adapter or simulator | Ends participant eligibility |
| `streamer.acknowledged` | Streamer overlay | Records that a candidate was noticed |

## Invariants

- `eventId` is globally unique within the session and stable across retries.
- `occurredAt` describes when the audience action happened; `receivedAt` describes processing arrival.
- Anonymous identity is used only for independence counting.
- Events are append-only; corrections are new events.
- Unknown event types are ignored safely and logged for diagnostics.

## Event-to-signal flow

```mermaid
flowchart LR
  E1[moment.stamp] --> I[independence]
  E2[chat.reaction] --> A[alignment]
  E2 --> M[momentum]
  E3[viewer.joined] --> D[eligible denominator]
  I --> C[Consensus]
  A --> C
  M --> C
  D --> C
```

## Design rationale

The envelope is deliberately small. It contains enough context for aggregation while avoiding a dependency on any one streaming platform or front-end structure.

## Future extensions

- Add signed source metadata for trusted adapters.
- Add event redaction policies.
- Version schemas independently from engine configuration.
- Support replay fixtures as first-class test artefacts.
