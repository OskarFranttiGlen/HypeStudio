# Hype Studio Streamer Experience — Product Requirements Document

**Product:** Hype Studio  
**Surface:** Streamer Companion Overlay  
**Status:** Product and architecture baseline  
**Audience:** Product, design, frontend, consensus-engine and demo teams  
**Core promise:** Help streamers see what the community decided was worth remembering.  
**Core slogan:** *Let the community do the remembering.*

## 1. Purpose

This document defines the Streamer Experience for Hype Studio. It describes the audience, product goals, interaction model, information architecture, visual states, client boundaries, acceptance criteria and future direction for the browser-based companion overlay used during a livestream.

The Streamer Experience is a presentation client over the Community Consensus Engine. It does not calculate hype, decide consensus, deduplicate participants or rank moments independently. It receives engine-produced read models and displays them in a form a busy streamer can understand with minimal attention. When the streamer acknowledges a moment, the client sends an intent; the engine remains responsible for interpreting its effect.

This is an implementation-ready product specification for the hackathon prototype. The prototype uses HTML, CSS and vanilla JavaScript, with simulated events and no backend. The design intentionally preserves contracts that can later support OBS browser sources, live platform adapters, persistence and clip review.

## 2. Executive Summary

Livestreamers receive a constant stream of chat messages and reactions, but live activity is difficult to interpret. A sudden burst may indicate excitement, confusion, spam or one highly active viewer. Important moments can pass before the streamer realises that the wider community noticed them.

Hype Studio gives the streamer a compact companion overlay that answers three questions:

1. Is the community’s energy currently rising?
2. Which moment is becoming a shared memory?
3. Why does the system believe that moment matters?

The overlay combines a Hype Meter, live moment timeline, explainable AI Companion and Best Moments review surface. It makes progressive confidence visible: a moment can be emerging, building, strong, confirmed, cooling or archived. The streamer is never forced to treat an early signal as a final verdict.

The primary interaction is not editing a score. It is acknowledging a moment. This lets the streamer signal that a candidate was noticed and useful for review without contaminating the community’s independent decision. A confirmed moment remains a community decision whether or not the streamer acknowledges it.

The desired demo experience is a short, credible loop:

```mermaid
flowchart LR
  A[Audience reactions] --> B[Consensus Engine]
  B --> C[Streamer overlay]
  C --> D[Streamer reads evidence]
  D --> E[Acknowledges moment]
  E --> F[Moment becomes review-ready]
  F --> G[Best Moments]
```

## 3. Product Vision

### 3.1 Vision statement

Hype Studio helps a streamer discover the memories their community is creating in real time. Instead of asking the streamer to monitor every message, it turns collective audience response into a calm, explainable companion layer.

### 3.2 Streamer promise

“While I am live, I can understand which moments are becoming meaningful to the community without stopping the stream or reading a dashboard full of noise.”

### 3.3 Product role

The Streamer Experience is a decision-support surface. It is not a control centre for streaming, a moderation console or an automatic clip publisher. Its job is to reduce the cost of noticing community memories while preserving the streamer’s judgement.

### 3.4 Product principles

- **Glanceable first:** The first view communicates state in seconds.
- **Evidence before recommendation:** A suggestion must show why it exists.
- **Community over volume:** The overlay distinguishes activity from agreement.
- **Progressive confidence:** Early candidates are useful without being overstated.
- **Stable live behaviour:** Small signal changes do not cause visual chaos.
- **Streamer remains in control:** Acknowledgement and review are explicit actions.
- **One engine, multiple surfaces:** Streamer and Audience experiences use the same moment state.

## 4. Goals

### 4.1 Primary goals

- Show current community momentum in a compact overlay.
- Surface the strongest active moment without requiring manual search.
- Explain each highlighted moment with independent, understandable evidence.
- Let the streamer acknowledge a candidate in one action.
- Preserve a live timeline of emerging, confirmed and cooling memories.
- Provide a Best Moments view for post-event review.
- Make empty, noisy and low-confidence sessions useful rather than misleading.
- Keep the client presentation-only and engine-driven.

### 4.2 Secondary goals

- Make the prototype compelling in a live demo.
- Provide stable visual states for future OBS browser-source integration.
- Support keyboard interaction and reduced motion.
- Make the engine’s confidence and limitations visible without exposing implementation complexity.

## 5. Non-goals

- Analysing the stream video or audio in the prototype.
- Replacing chat, moderation or broadcast-control tools.
- Showing every raw audience event.
- Ranking or publicly exposing individual viewers.
- Allowing the streamer to manually alter consensus or hype scores.
- Automatically creating or publishing clips.
- Providing production authentication, persistence or platform integrations.
- Making the AI Companion the source of truth for community decisions.

## 6. Users and Context

### 6.1 Primary user: streamer

The streamer is multitasking, speaking, playing or presenting. They may glance at the overlay for one or two seconds and return to the stream. They need high-signal summaries, stable state and clear next actions.

### 6.2 Secondary user: producer or moderator

A producer may watch the overlay more continuously and use Best Moments for later review. The first prototype does not require a separate producer role, but the layout should not prevent future role-based views.

### 6.3 Usage context

- Overlay visible beside or over the broadcast interface.
- Frequent live updates.
- Variable screen sizes.
- Potentially dark streaming environments.
- Attention divided between content, chat and audience.
- Keyboard and low-motion interaction preferred for professional use.

### 6.4 User jobs

- “Tell me when the audience is collectively reacting.”
- “Show me which moment is strongest right now.”
- “Explain whether this is broad agreement or just activity.”
- “Let me acknowledge a moment without interrupting the stream.”
- “Help me find the best memories after the session.”

## 7. Architecture

### 7.1 Client boundary

```mermaid
flowchart TB
  Engine[Community Consensus Engine]
  ReadModel[Streamer presentation read model]
  Overlay[Streamer Overlay]
  Intent[Streamer intents]

  Engine --> ReadModel --> Overlay
  Overlay --> Intent --> Engine
```

The overlay consumes a presentation read model containing moment IDs, timestamps, state, confidence, scores, reasons, limitations, ranking and acknowledgement status. It dispatches intents such as `streamer.acknowledged` and `moment.review_requested`. It must not calculate a new consensus score from event counts.

### 7.2 Read-model requirements

Each visible moment should expose:

- stable `momentId`;
- stream timestamp;
- lifecycle state;
- confidence band;
- bounded Hype Score;
- independent participant count;
- short reasons;
- limitations when relevant;
- clip confidence band when available;
- streamer acknowledgement state;
- last update time;
- engine and configuration version for diagnostics.

### 7.3 Update semantics

The client should process updates idempotently by `momentId` and update version. A stale update must not overwrite a newer state. Internal engine changes may be frequent, but the presentation layer should receive coalesced updates when possible. State transitions, new candidates, confirmation and acknowledgement should be delivered immediately.

### 7.4 Why this architecture

If the overlay owned business logic, the Audience Companion could disagree with it and future live integrations would require rewriting the product. A presentation-only boundary ensures that every surface uses one definition of “emerging”, “strong” and “confirmed”. It also makes the overlay easier to test with fixtures.

## 8. Information Architecture

### 8.1 Primary layout

The default overlay contains five regions:

1. **Header:** session status and compact controls.
2. **Hype Meter:** current community energy and confidence context.
3. **Featured Moment:** strongest active candidate with reason and action.
4. **Live Timeline:** recent and active moments.
5. **AI Companion / Best Moments:** explanation and review access.

```mermaid
flowchart TB
  Header[Session status and controls]
  Meter[Hype Meter]
  Featured[Featured Moment]
  Timeline[Live Timeline]
  Companion[AI Companion]
  Best[Best Moments]

  Header --> Meter --> Featured --> Timeline
  Featured --> Companion
  Timeline --> Best
```

### 8.2 Priority order

The visual priority is:

1. Current state: quiet, building or peak.
2. Strongest moment and whether it needs attention.
3. Evidence supporting the state.
4. Timeline context.
5. Review and historical information.

The overlay should never lead with a raw score while hiding whether confidence is insufficient.

## 9. Hype Meter

### 9.1 Purpose

The Hype Meter communicates current community energy at a glance. It is a live indicator, not a verdict that a moment is memorable.

### 9.2 Content

- bounded value from 0 to 100;
- plain-language state label;
- confidence band when the meter refers to a candidate;
- subtle trend indicator such as rising, steady or cooling;
- accessible text alternative.

Example:

> **82 — Community building**  
> 9 independent viewers reacted in the current moment window.

### 9.3 Behaviour

- Update smoothly within a bounded interval.
- Do not flash or pulse for every raw event.
- Use a stronger transition when the confidence band changes.
- Show “Not enough signal yet” rather than a misleading zero when no meaningful evidence exists.
- Allow a reduced-motion mode that replaces animation with static state changes.

### 9.4 Interpretation

The label must prevent the streamer from reading the score as a popularity metric. “High activity” and “building consensus” are different states and should not share identical copy.

## 10. Featured Moment

### 10.1 Purpose

Featured Moment is the overlay’s main attention target. It identifies the active candidate most deserving of streamer awareness according to the engine’s live ranking.

### 10.2 Required content

- stream timestamp;
- state label;
- confidence band;
- Hype Score or momentum indicator;
- independent participant count;
- one or two evidence reasons;
- limitation when important;
- acknowledge action;
- open details action.

### 10.3 Example card

> **03:04 — Building consensus**  
> 9 independent viewers reacted within 8 seconds. Momentum is rising across three intervals.  
> Limitation: eligible audience coverage is estimated.  
> **Acknowledge moment** · View details

### 10.4 Selection rules

The client does not select the Featured Moment by recalculating score. It receives a featured candidate from the Timeline Ranking Engine. If no candidate reaches the configured presentation threshold, the Featured Moment region shows a calm empty state.

### 10.5 Why a featured region

A long timeline forces the streamer to search. The featured region turns the engine’s current decision into a glanceable prompt while keeping detail available for users who want to inspect the evidence.

## 11. Live Timeline

### 11.1 Purpose

The Live Timeline preserves temporal context and lets the streamer understand how the session’s memories are forming.

### 11.2 Moment card states

| State | Presentation |
|---|---|
| Insufficient | Low emphasis, no recommendation |
| Emerging | Soft accent, “possible moment” label |
| Building | Rising accent, visible evidence |
| Strong | Highlight candidate treatment |
| Confirmed | Stable memory marker |
| Cooling | Reduced emphasis, history retained |
| Archived | Review-oriented presentation |

### 11.3 Ordering

Live Timeline prioritises current activity and recency while retaining a chronological cue. Best Moments uses a different ranking read model and may place an older confirmed moment above a newer building candidate. The UI should make the view label clear so this difference does not feel inconsistent.

### 11.4 Live update rules

- Insert a new card only when a new fused moment is created.
- Update an existing card in place when its signals change.
- Avoid moving a card for insignificant score changes.
- Use a visible transition when a card enters confirmed state.
- Never delete a confirmed card solely because activity cools.
- Preserve the streamer’s scroll position unless they explicitly choose “jump to latest”.

## 12. AI Companion

### 12.1 Purpose

AI Companion turns structured engine decisions into concise guidance that helps the streamer decide where to look. It is a constrained assistant, not an autonomous commentator.

### 12.2 Allowed messages

- “A possible community moment is forming. Keep watching.”
- “The community is aligning around this moment.”
- “This moment is confirmed as a shared memory.”
- “The signal is active but concentrated; confidence remains limited.”
- “This cooled moment is ready for review.”

### 12.3 Message structure

Every message should contain:

1. an observable statement;
2. the current state or confidence band;
3. an optional action;
4. a limitation when it changes interpretation.

### 12.4 Trigger policy

The companion speaks only on meaningful changes:

- a candidate first becomes emerging;
- confidence increases to strong;
- a moment becomes confirmed;
- a meaningful limitation appears;
- a confirmed moment becomes a review candidate.

It should not narrate every event or every small score movement.

### 12.5 Failure and fallback

If generated phrasing is unavailable, the client uses deterministic templates from reason codes. The UI must still display the structured reasons. A missing AI message must never hide a consensus decision.

## 13. Streamer Actions

### 13.1 Acknowledge moment

Acknowledgement records that the streamer noticed or accepted a candidate for review. It does not add consensus weight, change independent participant count or retroactively alter the Hype Score.

The interaction should be one click or one keyboard shortcut. The card then shows “Acknowledged” with a timestamp and remains available in Best Moments.

### 13.2 Open details

Details reveal the evidence behind the card:

- independent participant count;
- event-type summary;
- alignment and momentum interpretation;
- limitations;
- state transition history when available;
- clip confidence;
- engine version in diagnostics mode.

The details view should not expose anonymous participant IDs.

### 13.3 Review Best Moment

This opens the review surface for a candidate. In the prototype it may show the stream timestamp, reason summary and clip confidence. It must not imply that a video clip has been created.

### 13.4 Pause visual updates

The streamer may pause visual updates locally to read a card. This does not pause engine processing or audience events. The UI should clearly distinguish “overlay paused” from “session processing paused”.

## 14. State Machine and UX Behaviour

```mermaid
stateDiagram-v2
  [*] --> Quiet
  Quiet --> Emerging: engine emits candidate
  Emerging --> Building: independent agreement grows
  Building --> Strong: quality and breadth pass
  Strong --> Confirmed: confirmation threshold passes
  Building --> Cooling: momentum decays
  Confirmed --> Cooling: live activity decays
  Cooling --> Building: new coherent reactions
  Cooling --> Archived: session ends
```

### Quiet

The overlay is present but restrained. It communicates that the system is ready and that no meaningful community signal is currently available.

### Emerging

The overlay introduces a candidate with modest visual emphasis. Copy should invite attention, not claim that the moment is already shared.

### Building

The card and Hype Meter show directional change. Evidence becomes more prominent, especially independent participation and temporal alignment.

### Strong

The moment is eligible for Featured Moment treatment and AI Companion recommendation. The streamer can acknowledge it, but the UI should still distinguish strong from confirmed.

### Confirmed

The moment becomes a shared memory. Use stable emphasis, a memory marker and clear wording. Do not continue intense animation after confirmation.

### Cooling and archived

Cooling reduces live emphasis but preserves history. Archived moments move into Best Moments and remain available for post-stream review.

## 15. Visual and Interaction Design

### 15.1 Visual language

The overlay should use a dark, low-distraction surface suitable for streaming environments. State accents should be meaningful but not dependent on colour alone.

| Concept | Treatment |
|---|---|
| Quiet | Neutral surface and low motion |
| Emerging | Cool accent and subtle pulse |
| Building | Warm accent and rising indicator |
| Strong | Bright but bounded highlight |
| Confirmed | Stable memory marker |
| Limitation | Muted warning and explanatory text |

### 15.2 Typography

Use a clear hierarchy: state label and timestamp first, evidence second, numerical detail third. Avoid dense paragraphs. The streamer should be able to understand the card without opening details.

### 15.3 Motion

Motion communicates change, not decoration. New candidates can animate once; subsequent score changes should be subdued. Confirmation can use a short transition followed by a stable marker.

### 15.4 Responsive layouts

- **Compact overlay:** Hype Meter, Featured Moment and one timeline item.
- **Standard overlay:** Full five-region layout.
- **Review layout:** Expanded timeline and Best Moments.

The product should preserve the information hierarchy when space is limited rather than shrinking every element until it becomes unreadable.

### 15.5 Accessibility

- All actions are keyboard accessible.
- Focus remains visible and is not moved by live updates.
- State is communicated through text, icons or labels in addition to colour.
- Screen-reader labels include state, confidence and timestamp.
- Reduced-motion mode disables continuous pulses.
- Text contrast remains readable on dark surfaces.
- Relative timestamps have absolute or session-time alternatives.

## 16. Empty, Error and Edge States

### No signal

> No shared moment yet. Hype Studio is listening for independent community reactions.

This state reassures the streamer that the engine is active without inventing a highlight.

### Activity without agreement

> Activity is high, but reactions are concentrated. Consensus is still limited.

This is an important product demonstration: the system measures agreement, not merely volume.

### Insufficient data

> A possible moment is forming, but there is not enough evidence to recommend it yet.

### Engine update delayed

> Live analysis is catching up. Showing the last confirmed state.

The client should continue showing the last valid read model and avoid presenting stale data as current.

### Session ended

> Session complete. Review the community’s shared memories in Best Moments.

## 17. Demo Requirements

### 17.1 Recommended demo flow

1. Start with a quiet session.
2. Introduce one viewer stamp and show an emerging candidate.
3. Add independent reactions and show the Hype Meter building.
4. Show a concentrated burst that produces activity without confirmation.
5. Add broad, aligned reactions and confirm the primary moment.
6. Acknowledge the moment.
7. Open Best Moments and show the confirmed memory with reasons.

### 17.2 Deterministic behaviour

The simulator must use named scenarios and deterministic event timing. A presenter should be able to reproduce the same state transitions without relying on random events.

### 17.3 Demo-specific copy

Copy should use the product vocabulary consistently:

- “independent viewers” rather than “votes”;
- “community confidence” rather than “truth score”;
- “shared memory” rather than “viral moment”;
- “candidate” rather than “clip” until review is complete.

### 17.4 Why these demo requirements

The demo is also the first usability test of the product thesis. If users cannot see why one burst is activity and another is agreement, the central value is not yet clear. The scenario sequence makes that distinction visible without requiring a technical explanation.

## 18. Functional Requirements

### FR-1 Session status

The overlay must show whether the session is listening, processing, paused locally, ended or delayed.

### FR-2 Hype Meter

The overlay must display a bounded Hype Score, a plain-language state and an accessible text alternative.

### FR-3 Featured Moment

The overlay must show the engine-selected strongest active candidate when one meets the presentation threshold.

### FR-4 Explainability

Every featured or highlighted moment must show at least one evidence reason and any material limitation.

### FR-5 Timeline

The overlay must render moments by stable IDs and update them in place when the engine changes their state.

### FR-6 Acknowledgement

The streamer must be able to acknowledge a candidate with one primary action. The resulting status must be visible and must not change consensus metrics.

### FR-7 Best Moments

The overlay must provide access to ranked confirmed and strong candidates for review.

### FR-8 Keyboard support

All primary actions must be available through keyboard navigation.

### FR-9 Reduced motion

The overlay must provide a reduced-motion presentation that preserves state changes without continuous animation.

### FR-10 Safe degradation

When the engine is delayed or unavailable, the overlay must preserve the last valid state and communicate the limitation.

## 19. Non-functional Requirements

### Responsiveness

The overlay should acknowledge local streamer actions immediately and render meaningful engine updates without visible lag in the prototype.

### Stability

Frequent events must not cause layout thrashing, uncontrolled animation or continuous reordering.

### Maintainability

UI components should consume named fields and state values rather than duplicate scoring logic or threshold constants.

### Observability

Developer mode should expose moment IDs, update versions, last engine update and reason codes without exposing private participant information.

### Portability

The layout should remain usable as an OBS browser source and in a normal browser window.

## 20. Acceptance Criteria

The Streamer Experience is acceptable for the prototype when:

- [ ] The overlay can start in a quiet state without fabricated hype.
- [ ] A single audience stamp creates an emerging candidate, not a confirmed memory.
- [ ] Repeated events from one participant do not multiply independent agreement.
- [ ] Independent aligned reactions update one moment card.
- [ ] Hype can rise while consensus remains limited.
- [ ] A confirmed moment displays clear evidence and a stable memory marker.
- [ ] A cooling moment remains in the timeline.
- [ ] Acknowledgement is visible and does not change consensus values.
- [ ] Best Moments ranks candidates using the engine-provided read model.
- [ ] The AI Companion uses structured reasons and does not invent content meaning.
- [ ] Empty, delayed, concentrated-noise and session-ended states are usable.
- [ ] Live updates do not steal keyboard focus or reset scroll unexpectedly.
- [ ] Reduced motion and keyboard interaction work for primary actions.
- [ ] Streamer and Audience surfaces show the same moment state and moment ID.

## 21. Design Rationale

The Streamer Experience is intentionally compact because the streamer’s attention is scarce. It emphasises current state, strongest candidate and explanation before historical detail. This makes the overlay useful during live performance rather than turning it into an analytics dashboard.

The overlay distinguishes Hype Score from consensus because a streamer needs both early awareness and trustworthy confirmation. A lively moment may be worth watching before enough evidence exists to call it a shared memory. The separation allows the product to communicate that nuance instead of flattening every signal into one number.

The client does not contain business logic because consistency is more important than local convenience. If the overlay recalculates a score while the Audience Companion consumes the engine’s value, the product would have two incompatible truths. A presentation-only boundary also means simulated events can later be replaced by live events without rewriting the surface.

Acknowledgement is an explicit streamer intent rather than a score input because the streamer’s reaction is useful review metadata but not independent community evidence. This protects the integrity of the central product promise while still giving the streamer agency.

Progressive states and confidence bands are used instead of binary alerts because live evidence develops over time. They reduce false certainty, produce better demo behaviour and give the streamer a reason to keep watching a candidate before it is confirmed.

## 22. Future Extensions

### OBS integration

Package the overlay as a configurable browser source with transparent background, compact presets and safe-area controls.

### Producer mode

Add a denser review surface for moderators or producers who want more timeline context without changing the streamer’s glanceable view.

### Clip review

Connect confirmed memories to video ranges, allow streamer trimming and require explicit approval before publishing.

### Customisation

Support theme tokens, accent colours, compactness settings and creator-specific language while keeping state semantics consistent.

### Platform integrations

Consume live reactions and viewer presence from streaming platforms behind the canonical event contract.

### Historical memory library

Let streamers browse community memories across sessions, with clear session provenance and separate ranking from live hype.

### Personalised thresholds

Allow future configuration by stream format or audience size, but preserve explainability and avoid turning configuration into an opaque per-user score.

## Appendix A — Read Model Example

```json
{
  "sessionId": "session_demo_01",
  "sessionState": "live",
  "hype": {
    "score": 82,
    "label": "Community building",
    "trend": "rising",
    "confidenceBand": "strong"
  },
  "featuredMomentId": "moment_184200",
  "moments": [
    {
      "momentId": "moment_184200",
      "timestampLabel": "03:04",
      "state": "building",
      "confidenceBand": "strong",
      "hypeScore": 82,
      "independentParticipants": 9,
      "reasons": [
        "9 independent viewers reacted within 8 seconds",
        "momentum increased across three intervals"
      ],
      "limitations": [
        "eligible audience coverage is estimated"
      ],
      "streamerAcknowledged": false,
      "updateVersion": 14
    }
  ],
  "lastUpdatedAt": "2026-07-28T10:15:12.000Z"
}
```

## Appendix B — Streamer Intent Catalogue

| Intent | Meaning | Engine effect |
|---|---|---|
| `streamer.acknowledged` | Streamer noticed a moment | Adds review metadata; no consensus change |
| `moment.details_requested` | Streamer wants evidence | Read-only presentation action |
| `moment.review_requested` | Streamer opens review | Read-only presentation action |
| `overlay.updates_paused` | Local visual pause | Engine continues processing |
| `overlay.updates_resumed` | Local visual resume | Client catches up to latest read model |

## Appendix C — Recommended Copy Rules

- Say “independent viewers” when describing breadth.
- Say “community confidence” when describing evidence reliability.
- Say “building” when a moment is not yet confirmed.
- Say “confirmed shared memory” only after the engine emits confirmed state.
- Say “review candidate” rather than “clip” until media review is complete.
- State limitations plainly without apologetic or alarming language.
- Never claim to know what the audience felt beyond the available evidence.

