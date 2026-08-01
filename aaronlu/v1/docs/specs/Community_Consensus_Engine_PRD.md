# Community Consensus Engine — Product Requirements Document

**Product:** Hype Studio  
**Capability:** Hype Tracker — Stream Companion Overlay  
**Document status:** Proposed implementation baseline  
**Audience:** Product, architecture, frontend, data and future platform-integration teams  
**Target implementation:** Browser-based hackathon prototype with simulated events  
**Core slogan:** *Let the community do the remembering.*

## 1. Executive Summary

Hype Studio is a livestream companion that identifies moments a community collectively considers memorable. It does not analyse the video itself and it does not equate raw chat volume with importance. Instead, it listens to independent audience reactions, aligns them in time, extracts interpretable signals and progressively determines whether a shared memory is forming.

The Community Consensus Engine is the intelligence layer of Hype Studio. It receives canonical events from a simulator or, in a future product, from platform adapters. It fuses those events into time-bounded activity windows, extracts signals, calculates hype and community affinity, forms consensus, estimates confidence, ranks the resulting timeline and emits explainable decisions to the Streamer Overlay and Audience Companion.

The engine is a product boundary, not merely a utility module. The two user-facing clients must not reimplement its rules. A streamer should see the same moment state that an audience member sees, even if the two surfaces present it differently. This means the engine owns definitions such as “independent participant”, “building consensus”, “confirmed memory” and “clip candidate”. Clients own only presentation, interaction affordances and local view state.

The first release is intentionally deterministic and transparent. It runs in a browser, uses modern ES6 modules, has no backend and consumes simulated events. The architecture nevertheless uses production-shaped contracts: immutable events, idempotency, explicit versioning, reason codes, confidence bands and replaceable engines. This allows the demo to communicate a credible future without hiding uncertainty behind unexplained AI output.

The engine’s core question is:

> Has the community collectively decided this moment matters?

The answer is not a single number. It is a decision with evidence, limitations, lifecycle state and confidence. A high number of events from one participant may be activity. A smaller group of independent viewers reacting coherently may be genuine consensus. The engine therefore treats agreement, temporal alignment, diversity and persistence as primary evidence, while treating volume as supporting context.

The implementation should be considered successful when a simulated session can produce the following complete loop:

```mermaid
flowchart LR
  A[Simulated audience events] --> B[Event Fusion]
  B --> C[Signal Extraction]
  C --> D[Hype and Affinity]
  D --> E[Consensus Formation]
  E --> F[Moment Confidence]
  F --> G[Timeline and Clip Ranking]
  G --> H[Streamer and Audience read models]
  H --> I[Explainable decision]
```

The PRD defines behaviour, boundaries, rationale and examples for each engine. It does not define a production cloud topology, a final machine-learning model or a platform-specific API integration.

## 2. Product Vision

### 2.1 Vision statement

Livestreams generate enormous amounts of interaction, but streamers rarely know which moments the community genuinely considered memorable. Hype Studio turns distributed audience response into a living, explainable memory timeline.

The product changes the role of the audience from passive reaction source to collective editor of the stream’s memory. Viewers do not need to write a message, understand an algorithm or compete for visibility. A deliberate Moment Stamp, a coherent reaction or sustained participation can become evidence that a moment deserves attention. The community collectively creates a record that the streamer can acknowledge, review and eventually turn into clips.

### 2.2 Product promise

For streamers: “See what your community decided was worth remembering while you are still live.”

For viewers: “When something matters, mark it and see whether others felt the same.”

For the team: “Use one explainable intelligence layer across every Hype Studio surface.”

### 2.3 What the engine is and is not

The engine is a real-time interpretation layer over audience events. It is responsible for correlation, signal extraction, aggregation, confidence and decisions. It is not a video editor, sentiment oracle, moderator, viewer leaderboard or replacement for the streaming platform’s chat system.

It can say that a community response is coherent, independent and persistent. It cannot claim that the underlying content is objectively funny, impressive or important without an explicit content signal. The product language must preserve that distinction. “The community is aligning around this moment” is valid. “This is definitely the best play of the stream” is a recommendation that requires a separate ranking and review context.

### 2.4 Primary use cases

1. A streamer sees the Hype Meter rise, opens a moment card and understands why it is building.
2. A viewer stamps a moment and receives immediate confirmation that their action was recorded.
3. Multiple independent audience reactions form one candidate rather than many noisy entries.
4. A candidate becomes a confirmed shared memory when quality and consensus thresholds are met.
5. At the end of a session, the streamer sees a ranked set of Best Moments with evidence and clip confidence.
6. A demo operator replays deterministic scenarios showing quiet, emerging, building, peak, noisy and confirmed behaviour.

### 2.5 Success criteria

- A user can understand the difference between activity and consensus from the product UI.
- Every highlighted moment has at least one human-readable reason.
- Independent participants are counted once per moment window.
- Scores are stable enough that a small event does not cause distracting flicker.
- A confirmed moment remains available after its live momentum cools.
- The same engine output can drive both Streamer and Audience surfaces.
- The prototype can run without a backend and can later accept live adapters without changing its domain vocabulary.

## 3. Design Principles

### 3.1 Community first

The unit of value is a shared memory, not an individual performance metric. The engine must not reward the loudest participant or expose a public popularity hierarchy. Every aggregation rule should be reviewed against the question: does this help identify collective agreement?

### 3.2 Measure agreement, not activity

Event count is useful for understanding momentum, but it is insufficient for consensus. The engine keeps event volume, participant independence and temporal alignment as separate signals so that one cannot silently substitute for another.

### 3.3 Preserve independence before aggregation

The engine must retain enough anonymous participant identity to avoid counting repeated actions from one viewer as multiple independent voices. Aggregation happens after deduplication and window assignment, not before.

### 3.4 Explainable by construction

Explanation is an output requirement, not a later UI enhancement. Each decision includes contributing signal summaries, limiting factors, thresholds or band transitions and the engine configuration version used.

### 3.5 Progressive confidence

Live evidence arrives incrementally. The engine should allow a moment to be observed, emerging and building before it is confirmed. This avoids premature certainty and gives viewers a meaningful reason to participate.

### 3.6 Real-time without visual instability

The engine may update continuously, but clients should receive semantically meaningful changes rather than every internal fluctuation. State transitions, confidence-band changes and ranked-order changes are more important than insignificant decimal changes.

### 3.7 Event-driven and replaceable

Each engine has a narrow input/output contract and communicates through canonical events or derived records. The simulator, a future Twitch adapter and a replay fixture should all enter through the same boundary.

### 3.8 Honest uncertainty

If the sample is too small or reactions are too concentrated, the engine must say so. A low-confidence state is a useful product result, not an error to conceal.

### 3.9 Configuration over magic numbers

Thresholds, weights, cooldowns and windows belong in a versioned configuration object. The UI must not encode the same numbers independently. Configuration names should explain intent, for example `minimumIndependentParticipantsForStrongConfidence`.

### 3.10 Demo quality and production direction

The prototype may use in-memory state and simulated timing, but the contracts should not assume that. Stable IDs, schema versions, idempotency and replayability make the demo easier to reason about and reduce future migration cost.

## 4. Overall Architecture

### 4.1 Logical architecture

```mermaid
flowchart TB
  Source[Livestream event source or simulator]
  Ingress[Canonical event ingress]
  Fusion[Event Fusion Engine]
  Signals[Signal Extraction]
  Hype[Hype Score Engine]
  Affinity[Community Affinity Engine]
  Consensus[Consensus Formation Engine]
  Confidence[Moment Confidence Engine]
  Timeline[Timeline Ranking Engine]
  Clip[Clip Confidence Engine]
  Stamp[Moment Stamp Engine]
  AI[AI Companion Decision Engine]
  AntiSpam[Anti-spam Engine]
  ReadModel[Presentation read models]
  Streamer[Streamer Overlay]
  Audience[Audience Companion]

  Source --> Ingress --> Fusion
  Fusion --> Signals
  Fusion --> AntiSpam
  Signals --> Hype
  Signals --> Affinity
  Hype --> Consensus
  Affinity --> Consensus
  AntiSpam --> Consensus
  Consensus --> Confidence
  Confidence --> Timeline
  Timeline --> Clip
  Confidence --> AI
  Stamp --> Ingress
  Clip --> ReadModel
  AI --> ReadModel
  Timeline --> ReadModel
  ReadModel --> Streamer
  ReadModel --> Audience
```

The diagram shows logical ownership rather than a required runtime deployment. For the hackathon, these components may be ES6 modules in one browser process. Their separation is still required because it keeps the reasoning model testable and prevents UI code from becoming the hidden source of truth.

### 4.2 Component responsibilities

| Component | Input | Output | Primary responsibility |
|---|---|---|---|
| Canonical ingress | Source payloads | Immutable events | Validate envelope and assign processing identity |
| Event Fusion | Events | Activity windows | Correlate related events in time |
| Anti-spam | Events and windows | Quality annotations | Detect duplication and concentration |
| Signal Extraction | Windows | Normalised signals | Derive evidence without deciding memory status |
| Hype Score | Signals | Bounded hype score | Represent current energy and momentum |
| Community Affinity | Participant and signal data | Affinity score | Represent breadth and alignment of the community |
| Consensus Formation | Signals, hype, affinity | Consensus state | Decide whether agreement is forming |
| Confidence | Consensus evidence | Confidence band | Estimate reliability of the decision |
| Timeline Ranking | Moment records | Ordered candidates | Prioritise moments for presentation |
| Clip Confidence | Ranked moments and metadata | Clip suitability | Estimate usefulness for later review |
| Moment Stamp | User intent | Canonical stamp event | Convert an audience action into evidence |
| AI Companion | Decisions and reasons | Advice record | Provide constrained human-readable guidance |

### 4.3 Data ownership

The engine owns canonical moment records, signal snapshots, consensus decisions and explainability records. Presentation clients own ephemeral UI state such as expanded cards, scroll position and local animation state. A client may optimistically show that a stamp was submitted, but it may not optimistically claim that consensus increased.

### 4.4 Runtime assumptions

The prototype uses a monotonic session clock or a simulated stream clock. Event time is represented in milliseconds from session start as well as an ISO timestamp where useful. Internal updates may be synchronous in the prototype, but all module boundaries should be compatible with asynchronous processing.

### 4.5 Cross-cutting requirements

- **Idempotency:** processing the same `eventId` twice has no additional scoring effect.
- **Versioning:** event schemas, engine configuration and decision records expose versions.
- **Traceability:** every moment can list the event IDs or event counts that contributed to its current state.
- **Determinism:** a fixed fixture and configuration produce the same output.
- **Bounded state:** old event detail can be compacted into snapshots after the configured retention window.
- **Safe degradation:** missing optional metadata lowers confidence instead of causing a crash.

### 4.6 Why this architecture

The product needs multiple experiences but one definition of collective memory. A monolithic client-side function would make the first demo fast but would create three long-term problems: business rules would be duplicated, explanations would be improvised by the UI and live integrations would not share the simulator’s semantics. The layered architecture preserves a single reasoning path while keeping each part replaceable.

## 5. Event Fusion Engine

### 5.1 Purpose

The Event Fusion Engine converts a stream of individual canonical events into coherent activity windows that can represent a candidate moment. It answers: which events appear to refer to the same temporal moment, and which should remain separate?

### 5.2 Inputs

The engine consumes events such as `chat.reaction`, `moment.stamp`, `viewer.joined`, `viewer.left` and session lifecycle events. It does not assume that every event has a content ID. A reaction may point to a stream time, a current playback cursor or simply its occurrence time.

### 5.3 Fusion rules

1. Map each event to a session-relative target time.
2. Place it in the active sliding window whose bounds contain the target time.
3. Create a new candidate window when no compatible active window exists.
4. Merge adjacent windows when their gap is below the configured merge interval and their signal types are compatible.
5. Keep windows separate when a meaningful quiet gap, contradictory target time or session boundary exists.
6. Preserve the event IDs assigned to a window for explanation and replay.

### 5.4 Window properties

Each window contains a stable `momentId`, start and end time, first and latest event time, event count, distinct participant count, event-type counts and processing status. A window may be extended while new coherent events arrive. Once it passes its close delay, the engine can mark it cooling while still accepting late events within the late-arrival tolerance.

### 5.5 Example

Suppose five viewers stamp at 184.2s, 185.0s, 186.1s, 187.0s and 192.0s. With an active window of eight seconds and a merge gap of three seconds, the first four stamps form one candidate. The 192.0s stamp may join if the prior window remains open and the gap is acceptable; otherwise it forms a new candidate. The engine should explain the result through the window boundaries rather than presenting five separate “hype” items.

### 5.6 Late and duplicate events

An event received after its occurrence time can still join a window if it is within the session’s late-arrival tolerance. A duplicate `eventId` is ignored. An event outside the retention window is recorded as rejected with a reason such as `late_event_outside_retention` so diagnostics remain possible without changing historical decisions.

### 5.7 Why this engine exists

Consensus is about a shared moment, not a bag of unrelated events. Without fusion, the same community response would fragment into many weak candidates and the timeline would overstate the number of memorable moments. Fusion supplies the temporal unit on which all subsequent engines operate.

## 6. Event Types

### 6.1 Canonical event envelope

```json
{
  "eventId": "evt_184200_viewer42",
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

### 6.2 Required event types

| Type | Meaning | Important payload |
|---|---|---|
| `session.started` | Opens a processing session | session metadata, stream title |
| `session.ended` | Closes live processing | end reason, session time |
| `viewer.joined` | Adds an eligible participant | anonymous ID, cohort |
| `viewer.left` | Ends participation eligibility | anonymous ID, session time |
| `chat.reaction` | Represents a reaction | reaction kind, target time, intensity |
| `moment.stamp` | Deliberate viewer memory action | target time, intensity |
| `streamer.acknowledged` | Streamer noticed a candidate | moment ID, acknowledgement type |

### 6.3 Event semantics

`chat.reaction` is evidence of response but not automatically a stamp. A reaction may contribute to alignment and momentum while a deliberate stamp contributes stronger intent evidence. The engine must not infer that every message is an explicit memory decision.

`viewer.joined` and `viewer.left` affect the eligible denominator for affinity and consensus. When presence data is unavailable, the engine uses an unknown-denominator mode and reduces confidence rather than fabricating a viewer population.

`streamer.acknowledged` does not increase community consensus. It changes the review and presentation state and may modestly increase clip suitability because the streamer has validated that the candidate is useful to inspect.

### 6.4 Event validation

The ingress boundary rejects events without a session ID, event ID, type, occurrence time or schema version. Optional participant identity must be treated as unknown when absent. Numeric values such as intensity are clamped to the allowed range and annotated if corrected. Validation errors must be visible in developer diagnostics but must not break the session.

### 6.5 Why canonical types matter

Future platform adapters will produce very different source payloads. Canonical event types let the engine evolve independently from those platforms and make simulation fixtures useful as regression tests. They also keep the documentation and UI language tied to product concepts rather than vendor terminology.

## 7. Signal Extraction

### 7.1 Purpose

Signal Extraction transforms fused windows into normalised evidence. It does not decide whether the window is memorable. Its output should be inspectable, bounded and composable.

### 7.2 Core signals

| Signal | Definition | Interpretation |
|---|---|---|
| `stampIndependence` | Distinct eligible participants with deliberate stamps | Breadth of explicit memory intent |
| `reactionAlignment` | Degree to which events cluster around one time | Shared temporal reference |
| `momentum` | Change in independent reaction rate over intervals | Whether attention is rising or falling |
| `diversity` | Breadth across cohorts and event types | Whether response is concentrated |
| `persistence` | Evidence that response continues beyond one burst | Durability of interest |
| `signalQuality` | Completeness, consistency and source reliability | Trust in the evidence |
| `noisePenalty` | Duplicate, concentrated or suspicious activity | Evidence to discount |

### 7.3 Normalisation

Each signal is represented in the range 0–1, with a documented interpretation. A value of 0.8 for `reactionAlignment` should mean the same thing across demo scenarios. Raw counts remain available for explanations, but calculations use normalised values so the engine can operate across sessions of different size.

### 7.4 Independence

Independence is not simply the number of anonymous IDs in the event list. The extractor applies the moment-window participation rule: one participant contributes once to deliberate agreement, while additional events may affect momentum or persistence. Unknown identities cannot increase independent-participant count.

### 7.5 Alignment

Alignment considers the spread of target times and the proportion of events near the candidate’s centre. A broad reaction over a long period may represent general chat energy rather than a shared moment. The signal should decline as the time distribution becomes diffuse.

### 7.6 Momentum

Momentum compares the current independent-event rate with recent intervals. It should not be derived from total count alone. A candidate with ten reactions in the first interval and no further reactions is cooling; a candidate with four, six and nine reactions across consecutive intervals is building.

### 7.7 Diversity

Diversity prevents one cohort or event type from dominating interpretation. In the prototype, cohorts may be simulated. In production, cohort identity must be privacy-preserving and must not expose individual demographics. Diversity is a supporting signal, not a requirement that every audience segment participate.

### 7.8 Quality and missing data

When timestamps are imprecise, participant identity is unavailable or source metadata is incomplete, `signalQuality` decreases. The engine should continue to produce a candidate when possible but use a lower confidence band and explain the limitation.

### 7.9 Why extraction is separate

Separating signal extraction from scoring makes the model explainable and testable. Product teams can change the definition of momentum without rewriting consensus transitions, and future statistical models can improve one signal while preserving the decision contract.

## 8. Hype Score Engine

### 8.1 Purpose

The Hype Score Engine represents the current energy of a moment or session. Hype is a useful live indicator, but it is not equivalent to consensus and must never be the only confirmation criterion.

### 8.2 Model

```text
hypeScore = clamp(
  w_independence * stampIndependence
  + w_alignment * reactionAlignment
  + w_momentum * momentum
  + w_diversity * diversity
  + w_persistence * persistence
  - w_noise * noisePenalty,
  0, 100
)
```

Weights are named configuration values and must sum to a documented scale. A recommended prototype profile gives more weight to independence, alignment and momentum than to raw event volume. The exact values should be tuned against demo scenarios and recorded with the configuration version.

### 8.3 Session-level and moment-level scores

The session Hype Meter is a smoothed aggregate of active moment scores, capped so that multiple simultaneous candidates do not create an unbounded value. The moment score is local to its fused window. A session can feel lively while no single moment has enough agreement to confirm; the UI should be able to show “high energy, memories still forming”.

### 8.4 Smoothing and hysteresis

To avoid UI flicker, the engine may use a bounded smoothing interval and state hysteresis. A candidate should not fall from strong to emerging because of one missing event. However, smoothing must not hide real decay for too long. State transitions should use explicit enter and exit thresholds rather than rounding a continuously changing number.

### 8.5 Example

Candidate A has 12 events from two participants, high momentum and low diversity. Candidate B has seven events from seven participants, strong alignment and moderate momentum. Candidate A may show a higher raw activity count, but Candidate B should have stronger community affinity and a better path to confirmation. This distinction is central to the product.

### 8.6 Why hype is not consensus

The product has two audiences with different needs. A streamer benefits from knowing that energy is rising even before a memory is confirmed. The community benefits from a more conservative statement about collective agreement. Keeping hype separate allows both statements to be true without misleading users.

## 9. Community Affinity Engine

### 9.1 Purpose

Community Affinity represents how broadly and coherently a moment resonates across the eligible audience. It answers: does this look like a shared community response rather than a concentrated burst?

### 9.2 Inputs

- distinct independent participants;
- eligible participant estimate when available;
- cohort distribution;
- reaction and stamp mix;
- temporal alignment;
- anti-spam quality annotations;
- recent session participation history.

### 9.3 Affinity dimensions

1. **Breadth:** how many independent participants contribute.
2. **Coverage:** how much of the eligible audience is represented, when a denominator is trustworthy.
3. **Alignment:** whether participants point to the same time window.
4. **Balance:** whether evidence is excessively concentrated in one source or cohort.
5. **Reciprocity:** whether the moment receives more than one kind of meaningful signal, such as stamps and reactions.

### 9.4 Affinity score

Affinity is a bounded evidence score, not a social graph ranking. It can be calculated as a weighted combination of the dimensions above, with missing denominator data handled explicitly. If the eligible audience is unknown, breadth and alignment remain available but coverage is marked unavailable and confidence is reduced.

### 9.5 Privacy and fairness

The engine uses anonymous IDs only to deduplicate and aggregate within a session. It must not expose a list of who contributed. Cohort metadata should be coarse, optional and governed by privacy policy. No participant should receive more weight because of account status, spending or follower count unless a future product decision explicitly changes the fairness model.

### 9.6 Why affinity is separate from hype

Hype describes energy; affinity describes spread. These can diverge in useful ways. A small group may create intense hype but limited community affinity. A broad group may create a quiet but durable shared memory. Keeping the dimensions separate makes the product’s judgement more nuanced and the explanation more credible.

## 10. Consensus Formation Engine

### 10.1 Purpose

Consensus Formation turns signals into a product-level statement about whether a community decision is forming. It owns the distinction between activity, emerging agreement, strong agreement and confirmed memory.

### 10.2 Consensus states

| State | Meaning | Required behaviour |
|---|---|---|
| `insufficient` | Evidence is too weak or incomplete | Keep visible only in low-emphasis context |
| `emerging` | A coherent candidate is forming | Show an invitation to participate |
| `building` | Independent agreement is increasing | Show rising confidence and evidence |
| `strong` | Agreement is broad and high-quality | Promote as a highlight candidate |
| `confirmed` | Confirmation thresholds passed | Add to shared memories |
| `cooling` | Recent activity has decayed | Retain history, reduce live emphasis |
| `archived` | Session memory is finalised | Include in post-stream review |

### 10.3 Formation criteria

Consensus should consider, at minimum:

- minimum independent participants;
- minimum alignment;
- affinity or coverage evidence;
- signal quality;
- noise and concentration penalties;
- persistence or repeated support across intervals;
- session and window age.

No single threshold should be enough if the other quality signals contradict it. For example, a high count with a severe concentration penalty cannot confirm a moment.

### 10.4 Transition approach

Transitions use enter and exit thresholds. The threshold to enter `strong` can be higher than the threshold to remain `strong`, preventing jitter. Confirmation is intentionally harder than promotion to a candidate. Once confirmed, a moment remains confirmed as a historical decision even when its live score cools.

### 10.5 Decision record

```json
{
  "momentId": "moment_184200",
  "state": "building",
  "consensusScore": 0.72,
  "confidenceBand": "strong",
  "independentParticipants": 9,
  "reasons": [
    "9 independent viewers reacted within the same 8-second window",
    "reaction momentum increased for three intervals"
  ],
  "limitations": [
    "eligible audience coverage is unavailable"
  ],
  "engineVersion": "prototype-1",
  "updatedAt": "2026-07-28T10:15:12.000Z"
}
```

### 10.6 Why consensus is its own engine

Consensus is the product’s central business meaning. It should not be an accidental side effect of a score or a rendering condition. An explicit engine makes the rules reviewable by product and engineering teams and gives future experimentation a stable seam.

## 11. Moment Confidence Engine

### 11.1 Purpose

Moment Confidence estimates how reliable the current decision is. It is not the probability that the content is objectively good. It is the reliability of the available community evidence.

### 11.2 Inputs

- consensus score;
- independent sample size;
- temporal coherence;
- signal quality;
- data completeness;
- anti-spam status;
- persistence;
- agreement between different event types.

### 11.3 Confidence bands

| Band | Product language | Meaning |
|---|---|---|
| `insufficient` | Not enough signal yet | Do not recommend |
| `emerging` | A possible moment is forming | Early evidence |
| `building` | The community is starting to align | Growing evidence |
| `strong` | Broad, coherent agreement | Good candidate |
| `confirmed` | Shared memory confirmed | Stable community decision |

The engine should avoid displaying a confidence percentage unless it has been calibrated against historical labels. Bands are more honest for the prototype and easier to explain in a glanceable interface.

### 11.4 Reliability adjustments

Confidence increases with independent sample size up to a saturation point, with temporal coherence and persistence. It decreases when events are concentrated, timestamps are uncertain, duplicates are high or the denominator is missing. A moment with a high consensus score but only two participants can remain `building` rather than becoming `confirmed`.

### 11.5 Confidence decay

Live confidence may decay as a candidate cools, but historical confidence must be preserved in its archived decision record. The UI can show “confirmed earlier; cooling now” so users understand the difference between past consensus and current momentum.

### 11.6 Why confidence is separate from consensus

Two candidates can have the same apparent agreement but different evidence quality. Confidence lets the product express that distinction. It also gives future calibration work a dedicated metric without changing the user-facing meaning of consensus.

## 12. Timeline Ranking Engine

### 12.1 Purpose

The Timeline Ranking Engine orders moment records so users can quickly find the most relevant shared memories. It does not create new consensus decisions.

### 12.2 Ranking dimensions

- current or final confidence band;
- independent participant count;
- affinity and alignment;
- persistence;
- streamer acknowledgement;
- recency for live view;
- clip suitability for review view;
- duplicate or near-duplicate penalty.

### 12.3 Multiple views

The live timeline should prioritise recency and active momentum, while Best Moments should prioritise confirmed confidence, breadth and persistence. These are two read models over the same moment records, not two competing definitions of hype.

### 12.4 Stability rules

Small score changes must not reorder the entire timeline. Use a minimum rank-change delta or stable tie-breakers based on moment creation time. When a moment becomes confirmed, it may move to a confirmed section with an explicit transition rather than jumping invisibly.

### 12.5 Example

Moment A is recent and building with strong momentum. Moment B is older but confirmed and acknowledged by the streamer. The live view can show A near the top while Best Moments shows B first. The reason for this difference is view-specific priority, not inconsistent engine logic.

### 12.6 Why ranking is separate

Ranking is contextual presentation intelligence. If it were mixed into consensus, the product would risk changing what counts as a memory merely because a screen needed a different order. Keeping ranking downstream protects the meaning of confirmed state.

## 13. Clip Confidence Engine

### 13.1 Purpose

Clip Confidence estimates whether a confirmed or strong moment is a useful candidate for later clip review. It does not create or publish a clip and does not replace streamer approval.

### 13.2 Inputs

- moment confidence;
- temporal precision of the fused window;
- persistence and reaction density;
- streamer acknowledgement;
- proximity to session boundaries;
- availability of source timestamps or future media references;
- duplicate overlap with another candidate.

### 13.3 Output

The engine emits `clipConfidenceBand` values such as `not_ready`, `review_candidate` and `strong_candidate`, along with a suggested review range and reasons. The range is advisory because the actual content may begin before the first audience reaction and end after the last one.

### 13.4 Guardrails

- Never imply that a clip has been created.
- Do not publish without explicit streamer approval.
- Do not use clip confidence to increase community consensus.
- Preserve uncertainty when the media source is not available.

### 13.5 Why a separate engine

The best community memory is not always the best short clip. Clip usefulness depends on media boundaries, narrative completeness and review context. A separate engine lets the product add video-aware signals later without changing the community decision model.

## 14. Moment Stamp Engine

### 14.1 Purpose

The Moment Stamp Engine turns an audience action into a canonical, rate-limited event. It is the explicit bridge between audience intent and community evidence.

### 14.2 User experience contract

When a viewer activates Moment Stamp, the companion immediately shows local acknowledgement such as “Stamp recorded”. It then waits for the shared engine state before saying that the community has agreed. A viewer may see “You marked this” while the shared state remains “Still building”.

### 14.3 Processing rules

1. Validate session and target time.
2. Resolve or create an anonymous participant ID within the session.
3. Check rate limits and duplicate intent.
4. Emit one `moment.stamp` event with stable ID.
5. Allow Event Fusion and later engines to determine its contribution.
6. Return an acknowledgement record without promising a consensus transition.

### 14.4 Repeat stamps

Repeated stamps from the same participant in the same moment window do not increase independent agreement. They may be recorded as repeated intent for diagnostics, but their consensus weight is capped. A new stamp in a later, distinct moment window may contribute independently.

### 14.5 Why explicit stamping matters

The product needs a signal that represents deliberate memory intent, not just ambient chat behaviour. A low-friction stamp also gives the audience a direct role in the core promise without requiring them to produce text or compete for attention.

## 15. AI Companion Decision Engine

### 15.1 Purpose

The AI Companion Decision Engine converts structured engine output into concise, useful guidance for the streamer. It is a decision presentation layer, not the authority that decides whether a moment is memorable.

### 15.2 Allowed decisions

- `watch_candidate`: evidence is emerging; keep observing.
- `acknowledge_moment`: a strong or confirmed candidate deserves streamer attention.
- `review_best_moment`: a cooled or archived candidate is useful for review.
- `no_action`: evidence is insufficient or no meaningful change occurred.

### 15.3 Input contract

The engine receives moment state, confidence band, reasons, limitations, rank, acknowledgement status and session context. It must not receive raw private participant data. The generated advice must be traceable to structured fields.

### 15.4 Output contract

```json
{
  "decision": "acknowledge_moment",
  "message": "The community is aligning around this moment.",
  "reasons": [
    "9 independent viewers reacted in 8 seconds",
    "momentum has risen across three intervals"
  ],
  "confidenceBand": "strong",
  "actionable": true,
  "engineVersion": "prototype-1"
}
```

### 15.5 Explanation rules

- Lead with an observable community fact.
- State the current confidence band.
- Include a limitation when one materially affects interpretation.
- Avoid claiming access to video meaning unless a future content signal explicitly exists.
- Do not fabricate names, quotes or emotions.

### 15.6 Why AI is downstream

The product vision includes an AI Companion, but an opaque model must not become an unreviewable source of truth. Structured consensus decisions provide a safe foundation: an AI layer can improve phrasing later while the underlying evidence, state and thresholds remain deterministic and testable.

## 16. Anti-spam Engine

### 16.1 Purpose

The Anti-spam Engine identifies activity patterns that could make a moment look more consensual than it is. It protects the integrity of independent agreement while avoiding the claim that every unusual behaviour is malicious.

### 16.2 Signals

- duplicate event IDs;
- repeated events from one participant;
- unusually regular automated cadence;
- extreme concentration in a small participant set;
- event bursts that exceed configured rate limits;
- conflicting or impossible timestamps;
- invalid or missing source metadata.

### 16.3 Outputs

The engine emits quality annotations such as `clean`, `concentrated`, `rate_limited`, `duplicate_heavy` and `insufficient_metadata`. These annotations can reduce signal quality or cap consensus contribution. They should not expose an accusation to the audience UI.

### 16.4 Fairness rules

- A participant is not penalised merely for reacting quickly.
- A high-energy genuine moment may still be bursty; concentration is evidence to examine, not automatic rejection.
- Anti-spam adjustments must be explainable to internal operators.
- The prototype should use conservative caps rather than complex enforcement.

### 16.5 Rate limiting

Moment Stamp actions should have a per-participant cooldown and a per-window contribution cap. The UI should explain that additional stamps are already represented, not punish the viewer with a confusing error.

### 16.6 Why anti-spam is part of consensus

If the engine counts all activity equally, a small coordinated burst can undermine the product promise. Anti-spam is therefore not an optional moderation add-on; it is a quality input to the community decision. It must remain separate from the core score so its effect is visible and adjustable.

## 17. State Machine

### 17.1 Moment state model

```mermaid
stateDiagram-v2
  [*] --> Insufficient
  Insufficient --> Emerging: minimum coherent evidence
  Emerging --> Building: independent agreement increases
  Emerging --> Insufficient: evidence expires before growth
  Building --> Strong: quality and breadth pass candidate threshold
  Building --> Cooling: momentum decays
  Strong --> Confirmed: confirmation threshold and quality pass
  Strong --> Building: evidence weakens but remains coherent
  Confirmed --> Cooling: live activity decays
  Cooling --> Building: new coherent reactions arrive
  Cooling --> Archived: session ends or retention expires
  Confirmed --> Archived: session ends
```

### 17.2 Transition invariants

- No state transition is caused by a presentation client.
- `confirmed` is a historical decision and is never silently downgraded.
- `cooling` describes current activity, not whether the moment mattered earlier.
- A candidate cannot skip directly from one isolated event to `confirmed`.
- A transition emits a decision record with reasons and configuration version.

### 17.3 State-specific presentation guidance

`insufficient` is low emphasis. `emerging` invites attention without claiming agreement. `building` communicates rising confidence. `strong` is eligible for highlight treatment. `confirmed` becomes a shared memory. `cooling` remains visible but stops competing with active moments. `archived` belongs in the session memory view.

### 17.4 Why a state machine

Continuous scores alone are difficult to interpret and easy for clients to misuse. Explicit states give product language, stable UI behaviour and testable transition scenarios. They also allow future engine improvements without changing the basic experience contract.

## 18. Event Flow

### 18.1 End-to-end sequence

```mermaid
sequenceDiagram
  participant Viewer as Audience Companion
  participant Ingress as Canonical Ingress
  participant Fusion as Event Fusion
  participant Signal as Signal Extraction
  participant Engine as Consensus Engines
  participant Read as Presentation Read Model
  participant Streamer as Streamer Overlay

  Viewer->>Ingress: moment.stamp
  Ingress->>Fusion: validated event
  Fusion->>Signal: updated moment window
  Signal->>Engine: normalised signals
  Engine->>Engine: score, affinity, consensus, confidence
  Engine->>Read: moment.updated + explanation
  Read-->>Streamer: render candidate
  Read-->>Viewer: update shared pulse
```

### 18.2 Event flow stages

1. A source emits or simulates an event.
2. Ingress validates the envelope and deduplicates the event ID.
3. Event Fusion assigns the event to a moment window.
4. Anti-spam annotates quality and contribution caps.
5. Signal Extraction recalculates the window snapshot.
6. Hype and Affinity engines calculate supporting scores.
7. Consensus Formation evaluates lifecycle transition.
8. Confidence estimates evidence reliability.
9. Timeline and Clip engines update derived rankings.
10. AI Companion emits a constrained recommendation when a meaningful decision changes.
11. Presentation read models publish a stable update to both clients.

### 18.3 Update frequency

Internal calculations may happen for every accepted event. Presentation updates should be coalesced when several events arrive in one short interval, unless a state transition or user acknowledgement needs immediate visibility. This preserves responsiveness without creating a vibrating timeline.

### 18.4 Failure behaviour

If an optional engine fails, the pipeline should retain the last valid decision and mark the affected field unavailable. If Event Fusion fails, the system should stop creating new decisions for that event and surface a developer diagnostic. A malformed event must not terminate the session.

### 18.5 Why this flow

The flow makes the decision path inspectable. A developer can trace a highlighted card back to a window, signals, thresholds and event IDs. That traceability is essential for a demo whose central value proposition is explainable collective memory.

## 19. Simulation Rules

### 19.1 Purpose

Simulation provides deterministic, visually compelling scenarios before live platform integrations exist. It must exercise the same canonical event path as future adapters.

### 19.2 Simulator principles

- Events are generated from scenario definitions, not UI-specific shortcuts.
- Each scenario has a stable seed or explicit event sequence.
- The simulator can pause, resume, accelerate and replay.
- Scenario labels explain the intended state transition.
- The simulator can create both clean and noisy evidence.

### 19.3 Required scenarios

#### Quiet stream

Few reactions, low momentum and no coherent window. Expected result: low Hype Meter, no highlight recommendation and an honest “waiting for community signal” state.

#### Emerging moment

Three independent viewers react within a short period. Expected result: one emerging candidate, low-to-building confidence and a prompt that more evidence is forming.

#### Consensus build

Independent stamps arrive in increasing intervals from several participants. Expected result: rising momentum, strong affinity, a visible state transition and an explainable AI Companion suggestion.

#### Confirmed memory

Enough independent participants react with high alignment and persistence. Expected result: confirmed shared memory, stable timeline marker and Best Moments eligibility.

#### Concentrated noise

Many events come from one participant or a small repeated set. Expected result: high activity but capped independence, an explicit concentration limitation and no premature confirmation.

#### Cooling moment

A previously strong moment receives no new events. Expected result: live emphasis declines, state becomes cooling, historical evidence remains and the candidate stays in the timeline.

#### Competing moments

Two coherent windows form close together. Expected result: two candidates remain distinct, ranking is stable and evidence is not merged without temporal compatibility.

### 19.4 Simulator controls

The prototype should expose scenario selection, playback speed, pause/resume and optional event inspection. A demo operator should be able to move from emerging to confirmed within a predictable time while still showing the actual event flow.

### 19.5 Why simulation rules matter

An ad hoc random generator can make a demo look active but cannot prove that the product behaves correctly. Deterministic scenarios make architecture visible, support regression testing and allow the team to rehearse the narrative without relying on luck.

## 20. Demo Behaviour

### 20.1 Demo narrative

The recommended demonstration starts in a quiet state, introduces a possible moment, shows independent audience participation, demonstrates the distinction between activity and agreement, confirms a shared memory and finishes with Best Moments review.

```mermaid
journey
  title Hype Studio live demo
  section Discover
    Audience watches quietly: 3: Audience
    First viewer stamps a moment: 4: Audience
  section Align
    More independent viewers react: 5: Audience
    Streamer sees confidence building: 5: Streamer
  section Remember
    Moment becomes confirmed memory: 5: Engine
    Streamer acknowledges candidate: 4: Streamer
  section Review
    Best Moments ranks the session: 5: Streamer
```

### 20.2 Visual behaviour

- The Hype Meter changes smoothly but does not flash for every event.
- A new moment card appears with an emerging label and a concise reason.
- Independent participant count is visible where it helps explain agreement.
- State transitions use a single clear animation and then settle.
- Confirmed memories use a stable visual marker, not continuous attention-grabbing motion.
- A noisy candidate can show high activity while remaining lower confidence.

### 20.3 AI Companion behaviour

The companion should speak only when the decision changes materially: a candidate emerges, confidence strengthens, a moment confirms, or an important limitation appears. It should not narrate every event. Messages should remain short enough for a streamer to scan and should link to the underlying moment card.

### 20.4 Empty and edge states

The demo must include an empty state, an insufficient-data state, a concentrated-noise state and a cooling state. These states make the product credible because they show that the engine does not manufacture memories when evidence is absent.

### 20.5 Acceptance checks

- Starting a session produces no fake confirmed memories.
- A single participant cannot confirm a moment through repeated events.
- A coherent sequence causes one candidate, not a list of fragments.
- Confirmation produces a reason that cites independent participation and alignment.
- Cooling does not delete the memory.
- Streamer acknowledgement changes review state but not community consensus.
- Audience and Streamer surfaces converge on the same moment ID and state.

### 20.6 Why this demo behaviour

The demo should tell the product story through visible transitions. The audience causes evidence, the engine interprets it, the streamer receives a useful explanation and the memory persists. Each stage reinforces the slogan instead of presenting an unrelated dashboard of numbers.

## 21. Future Extensions

### 21.1 Live platform adapters

Add adapters for Twitch, YouTube Live and other platforms behind the canonical ingress boundary. Each adapter should map platform events to the same event types and document what metadata is unavailable or approximate.

### 21.2 Persistent event log and replay

Store immutable events and engine snapshots so sessions can be replayed, audited and evaluated. Replay enables weight tuning without requiring a live audience and gives product teams a way to compare engine versions.

### 21.3 Calibrated confidence

Collect streamer review labels and evaluate whether strong or confirmed candidates are useful. Calibrate confidence bands against observed outcomes while preserving the explainability contract.

### 21.4 Media-aware clip creation

Connect clip confidence to video timestamps, scene boundaries, audio peaks and streamer approval. The community engine should continue to provide the reason the moment mattered; media tooling should provide the actual edit.

### 21.5 Moderation and abuse resistance

Add trusted-source signals, coordinated manipulation detection, privacy controls and configurable moderation policies. These should reduce evidence quality or suppress unsafe outputs without changing the underlying product meaning of consensus.

### 21.6 Personal and community memories

Support private viewer bookmarks alongside public shared memories. Personal memory must remain distinct from community consensus so an individual’s preference is not misrepresented as group agreement.

### 21.7 Cross-session memory

Allow communities to revisit memorable moments across a creator’s streams. Cross-session ranking should preserve session-level provenance and avoid letting historical popularity overpower current-session evidence.

### 21.8 Model-assisted explanation

Use a language model to improve phrasing only after structured reasons are generated. The model should operate under a constrained schema, cite supplied evidence and be replaceable without changing engine decisions.

### 21.9 Operational observability

Add metrics for event acceptance, duplicate rate, window count, state transitions, confirmation latency, false-positive review and engine version distribution. Observability should help the team tune the system without exposing internal diagnostics to viewers.

### 21.10 Why these extensions are sequenced later

The core product value can be demonstrated with simulated events and transparent rules. Persistent storage, live integrations, media analysis and model assistance are valuable only after the team can measure whether the basic community-memory loop is understandable and useful. Sequencing extensions this way reduces architectural risk and protects the central promise.

# Appendix A — Reference Data Structures

## A.1 Fused moment window

```json
{
  "momentId": "moment_184200",
  "sessionId": "session_demo_01",
  "startTimeMs": 184200,
  "endTimeMs": 192200,
  "eventIds": ["evt_1", "evt_2", "evt_3"],
  "eventCounts": {
    "moment.stamp": 3,
    "chat.reaction": 8
  },
  "distinctParticipants": 9,
  "status": "open",
  "fusionVersion": "prototype-1"
}
```

## A.2 Signal snapshot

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

## A.3 Presentation read model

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
    "momentum is rising"
  ],
  "limitations": [
    "coverage is estimated for this session"
  ],
  "clipConfidenceBand": "review_candidate",
  "streamerAcknowledged": false,
  "updatedAt": "2026-07-28T10:15:12.000Z"
}
```

# Appendix B — Configuration Catalogue

Configuration should be centralised and versioned. The following names describe intent without prescribing final values:

| Configuration | Purpose |
|---|---|
| `fusion.activeWindowMs` | Duration for assigning events to an active candidate |
| `fusion.mergeGapMs` | Maximum gap for merging compatible windows |
| `fusion.lateArrivalToleranceMs` | Late-event acceptance boundary |
| `consensus.minimumIndependentParticipants` | Minimum breadth before strong consideration |
| `consensus.confirmationThreshold` | Evidence required for confirmed state |
| `confidence.minimumSampleSize` | Sample-size floor for high confidence |
| `antiSpam.participantCooldownMs` | Stamp cooldown for one participant |
| `antiSpam.windowContributionCap` | Maximum independent contribution per window |
| `ranking.rankChangeDelta` | Stability threshold for reorder behaviour |
| `demo.updateIntervalMs` | Presentation update cadence in simulation |

Changing a value must update the configuration version included in decision records. A scenario should identify the version it expects so that a replay remains explainable after tuning.

# Appendix C — Reason Code Catalogue

Recommended structured reason codes include:

- `independent_participants_increased`
- `reaction_window_is_coherent`
- `momentum_increased`
- `persistence_detected`
- `community_affinity_broad`
- `sample_size_insufficient`
- `participant_concentration_high`
- `coverage_unavailable`
- `duplicate_activity_discounted`
- `moment_cooling`
- `streamer_acknowledged`
- `clip_boundary_uncertain`

Reason codes should be stable for analytics and tests, while display text remains localisable and appropriate to the audience. A reason should describe evidence, not pretend to know the emotional meaning of the underlying stream content.

# Appendix D — Quality Checklist

Before implementation is considered complete, verify:

- [ ] All events use the canonical envelope.
- [ ] Duplicate IDs are idempotent.
- [ ] One participant cannot multiply consensus in one window.
- [ ] Fusion creates one coherent moment for a coherent event burst.
- [ ] Hype and consensus can diverge without contradictory UI labels.
- [ ] Missing data lowers confidence rather than inventing evidence.
- [ ] Every state transition carries reasons and engine version.
- [ ] Confirmed moments remain in history after cooling.
- [ ] Ranking does not change consensus state.
- [ ] Clip confidence does not publish or imply a clip.
- [ ] AI Companion output is grounded in structured reasons.
- [ ] Audience and Streamer clients consume the same moment state.
- [ ] Simulator scenarios are deterministic and replayable.
- [ ] Empty, noisy and cooling states are demonstrable.
- [ ] Reduced-motion and keyboard behaviour are supported by the clients.

# Appendix E — Implementation Readiness and Verification Strategy

## E.1 Module readiness

Implementation can begin when each engine has a named module boundary, an input schema, an output schema and a small set of deterministic fixtures. The first fixture should be intentionally boring: one session, one participant and one reaction. It verifies that the pipeline can ingest an event without accidentally declaring a memory. The next fixtures should increase one variable at a time: additional independent participants, tighter timestamps, sustained momentum and then noise. This progression makes failures attributable to a single rule rather than to an opaque scenario.

Each module should expose a pure calculation path wherever practical and a thin stateful coordinator where session state is required. Pure calculations are easier to test and replay; coordinators are responsible for event ordering, retention and publication. The prototype does not need dependency injection infrastructure, but constructors or factory functions should make configuration and clock access explicit so that tests do not depend on real wall-clock time.

## E.2 Verification layers

**Contract verification** checks that canonical events, signal snapshots, decision records and read models contain required fields and versions. **Unit verification** checks normalisation, deduplication, window assignment, scoring and transition thresholds. **Scenario verification** replays complete deterministic sessions and asserts the expected state sequence. **Presentation verification** checks that the Streamer and Audience clients render the same moment ID, state and confidence band. **Manual demo verification** confirms that the narrative remains understandable at realistic pacing and on the target viewport sizes.

The team should test negative evidence as deliberately as positive evidence. A noisy burst must remain unconfirmed. An event with an unknown participant must not increase independent agreement. A late event outside retention must not change an archived decision. A missing denominator must produce a limitation rather than a guessed coverage value. These cases protect the product’s trustworthiness more than another happy-path animation.

## E.3 Versioning and migration

Every decision record includes an engine version and configuration version. When a scoring weight or threshold changes, the system should be able to identify which version produced an existing record. The hackathon may keep only the active version in memory, but the data shape must leave room for historical comparison. A future replay service can then compare versions using the same event stream without rewriting the original session.

Schema changes should be additive where possible. Removing a field or changing the meaning of a state requires an architecture decision record and a migration note. Display text may change independently from reason codes, but reason codes should remain stable enough for analytics, tests and support tooling.

## E.4 Observability requirements

At minimum, developer diagnostics should expose accepted and rejected event counts, duplicate count, active window count, state transitions, current engine version and the last reason for each visible candidate. Diagnostics may be hidden from the audience and streamer in the polished view, but the team needs them during the demo to explain unexpected behaviour quickly. Observability is especially important because the prototype has no durable backend or external monitoring service.

## E.5 Operational handoff

Before the prototype is handed to another developer, the repository should contain the canonical vocabulary, scenario fixtures, configuration defaults, decision examples and a short runbook describing how to reproduce each demo state. This documentation is the contract between product intent and implementation. If a future implementation chooses a different internal algorithm, it is acceptable only when the externally visible event semantics, confidence language and explainability guarantees remain intact.
