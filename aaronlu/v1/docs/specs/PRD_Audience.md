# Hype Studio Audience Experience — Product Requirements Document

**Product:** Hype Studio  
**Surface:** Audience Companion  
**Status:** Product and architecture baseline  
**Audience:** Product, design, frontend, consensus-engine and demo teams  
**Core promise:** Give viewers a simple way to help the community remember a livestream.  
**Core slogan:** *Let the community do the remembering.*

## 1. Purpose

This document defines the Audience Experience for Hype Studio. It specifies how viewers participate in the shared memory of a livestream, how the companion communicates collective confidence, how personal actions differ from community decisions, and how the browser client integrates with the Community Consensus Engine.

The Audience Experience is a presentation and intent client. It renders engine-produced community state and emits canonical user intents such as `moment.stamp`. It does not calculate consensus, decide whether a moment is memorable, rank participants or apply business rules locally.

The initial target is a browser-based hackathon prototype built with HTML, CSS and vanilla JavaScript. Events are simulated, there is no backend and identity is represented by anonymous session-scoped identifiers. The product boundaries are intentionally designed so future platform integrations, persistence and mobile companions can be added without changing the community-memory model.

## 2. Executive Summary

Viewers experience memorable moments before a streamer can always recognise them. They may react in chat, send an emoji or simply feel that a moment should be remembered, but those individual signals are usually fragmented and quickly disappear. Hype Studio gives the audience a deliberate, low-friction way to mark that moment and see whether others noticed it too.

The audience companion is built around five capabilities:

1. **Moment Stamp:** mark the current stream moment as worth remembering.
2. **Live Hype Pulse:** see whether collective energy is quiet, rising or cooling.
3. **Community Confidence:** understand whether a candidate is emerging, building or confirmed.
4. **Memory Timeline:** browse the moments forming during the current session.
5. **Shared Memories:** revisit moments the community collectively retained.

The product must avoid turning participation into a public popularity contest. A viewer’s stamp is acknowledged personally, but it does not immediately claim that the whole community agrees. Repeated stamps from one viewer do not multiply consensus. A moment becomes a shared memory only when the Community Consensus Engine finds sufficient independent, coherent and quality-supported evidence.

```mermaid
flowchart LR
  Watch[Viewer watches stream] --> Notice[Viewer notices a moment]
  Notice --> Stamp[Moment Stamp]
  Stamp --> Engine[Community Consensus Engine]
  Engine --> Pulse[Live Hype Pulse]
  Engine --> Confidence[Community Confidence]
  Engine --> Timeline[Memory Timeline]
  Engine --> Shared[Shared Memories]
```

## 3. Product Vision

### 3.1 Vision statement

Hype Studio makes the audience a co-author of the stream’s memory. When enough independent viewers point to the same moment, the product transforms a fleeting reaction into a visible, explainable community memory.

### 3.2 Audience promise

“When something matters to me, I can mark it in one action and see whether the community felt the same.”

### 3.3 Product role

The Audience Experience is a participation and reflection surface. It helps a viewer contribute, understand collective state and browse memories. It does not attempt to show the full complexity of the event-processing pipeline or expose private participant-level data.

### 3.4 Experience principles

- **Low friction:** Stamping takes one clear action.
- **No false certainty:** Personal acknowledgement and community confirmation are separate.
- **Community over competition:** No viewer leaderboard or public individual ranking.
- **Visible contribution:** A viewer can see that their stamp was recorded.
- **Shared interpretation:** Audience and Streamer surfaces use the same moment state.
- **Respect attention:** The companion supports watching rather than demanding constant interaction.
- **Privacy by default:** Anonymous aggregation is sufficient for the product loop.

## 4. Goals

### 4.1 Primary goals

- Let a viewer mark a memorable moment quickly.
- Provide immediate personal feedback after a stamp is submitted.
- Show whether the wider community is aligning around that moment.
- Explain confidence in plain language.
- Let viewers browse a session’s confirmed memories.
- Prevent repeated activity from one viewer from appearing as independent consensus.
- Keep audience state consistent with the Streamer Overlay.
- Make sparse, noisy and uncertain sessions useful and honest.

### 4.2 Secondary goals

- Make community participation visible without exposing individual identities.
- Support mobile-first and compact browser layouts.
- Provide a compelling hackathon demonstration of collective remembering.
- Leave room for personal bookmarks, reactions and cross-session memory in the future.

## 5. Non-goals

- Replacing the livestream chat or platform reaction controls.
- Publicly ranking viewers, stamps or participation volume.
- Showing names, handles or identifiable audience behaviour in the prototype.
- Letting a viewer directly increase a Hype Score or confirm a memory.
- Analysing video, audio or viewer sentiment.
- Automatically producing or publishing clips.
- Implementing production accounts, payments, moderation tooling or storage.
- Making every individual reaction visible to every other viewer.

## 6. Users and Context

### 6.1 Primary user: viewer

The viewer is watching a live stream and may be using a phone, browser tab or companion window. They want to participate without interrupting the experience. They may join late, leave early, miss context or participate only once during the session.

### 6.2 Secondary user: returning community member

A returning viewer wants to revisit the moments the community remembered. They value a simple Memory Timeline and Shared Memories view more than raw participation statistics.

### 6.3 Usage context

- Mobile-first or narrow browser viewport.
- Interaction may happen while the viewer is watching another stream window.
- Network or event updates may arrive in bursts.
- The viewer may not understand consensus algorithms.
- Accessibility needs include keyboard, screen reader, reduced motion and readable contrast.

### 6.4 User jobs

- “Mark this moment before it passes.”
- “Tell me whether others noticed it too.”
- “Help me understand why this is becoming a shared memory.”
- “Show me the moments the community retained.”
- “Let me participate without being publicly ranked.”

## 7. Architecture

### 7.1 Client boundary

```mermaid
flowchart TB
  Viewer[Audience viewer]
  Companion[Audience Companion]
  Intent[Audience intents]
  Ingress[Canonical event ingress]
  Engine[Community Consensus Engine]
  ReadModel[Audience read model]

  Viewer --> Companion
  Companion --> Intent --> Ingress --> Engine
  Engine --> ReadModel --> Companion
```

The companion renders a read model containing community-level state and emits a `moment.stamp` intent. It must not inspect raw participant lists or independently count stamps. The engine is the only authority for independent participation, confidence bands, lifecycle transitions and shared-memory confirmation.

### 7.2 Audience read-model requirements

The client should receive:

- session status;
- current stream time or synchronisation state;
- current Hype Pulse state;
- featured or recently active moment;
- moment ID and timestamp;
- lifecycle state;
- confidence band and plain-language label;
- independent participant count or a privacy-safe range;
- evidence reasons and limitations;
- whether the current viewer has stamped the moment;
- confirmed Shared Memories;
- update version and last update time.

### 7.3 Personal versus community state

The read model has two distinct categories:

- **Personal state:** whether this viewer has stamped a particular moment, local confirmation feedback and optional future private bookmarks.
- **Community state:** Hype Pulse, consensus state, confidence band, shared memory status and aggregate evidence.

The client must not display personal state as if it were community agreement. “You marked this” and “Shared memory confirmed” are separate messages and may appear at different times.

### 7.4 Why this architecture

Keeping the client thin protects fairness and consistency. If each viewer’s browser calculated its own consensus, two viewers could see different truths based on timing or incomplete event data. A shared engine read model ensures that audience members and the streamer see one community decision while retaining appropriate personal feedback.

## 8. Information Architecture

### 8.1 Primary surfaces

1. **Live Companion:** current pulse, Moment Stamp and active confidence.
2. **Moment Detail:** reasons, limitations and participation context.
3. **Memory Timeline:** chronological or live-ranked session view.
4. **Shared Memories:** confirmed moments retained by the community.
5. **Participation feedback:** local confirmation after an action.

```mermaid
flowchart TB
  Live[Live Companion]
  Stamp[Moment Stamp]
  Pulse[Live Hype Pulse]
  Detail[Moment Detail]
  Timeline[Memory Timeline]
  Memories[Shared Memories]

  Live --> Stamp
  Live --> Pulse
  Live --> Detail
  Live --> Timeline
  Timeline --> Memories
```

### 8.2 Information priority

The first screen should answer:

1. Is the session live and synchronised?
2. What is the current community state?
3. Can I stamp this moment?
4. Has the community begun to align?

Historical detail should be one interaction away and should not compete with the primary action while the stream is live.

## 9. Moment Stamp

### 9.1 Purpose

Moment Stamp is the audience’s deliberate contribution to the community memory. It captures the viewer’s intent that the current or selected stream time deserves attention.

### 9.2 Primary interaction

The control should be prominent, understandable and available without a multi-step form. Recommended labels include “Stamp this moment” and, after submission, “Moment stamped”. The control must communicate that a stamp is a contribution, not a vote that guarantees confirmation.

### 9.3 Submission flow

```mermaid
sequenceDiagram
  participant Viewer
  participant UI as Audience Companion
  participant Ingress
  participant Engine as Consensus Engine

  Viewer->>UI: Tap Moment Stamp
  UI-->>Viewer: You marked this moment
  UI->>Ingress: moment.stamp intent
  Ingress->>Engine: validated canonical event
  Engine-->>UI: community state update
  UI-->>Viewer: Still building or Shared memory confirmed
```

The immediate local acknowledgement is required for responsiveness. The shared result arrives from the engine and may remain emerging or building.

### 9.4 Target time

By default, a stamp targets the current synchronised stream time. If the companion supports a short recent-history selector, the viewer may choose a nearby time window. The client must send the target time and not infer a new moment ID locally.

### 9.5 Repeat actions

After a viewer stamps an active moment, the control should show that their contribution is already recorded. A repeated action may be accepted for diagnostics or ignored, but it must not create additional independent consensus weight. The UI should avoid presenting rate limiting as a punishment; the message can say “Your stamp is already counted for this moment.”

### 9.6 Offline or delayed submission

If the event cannot be submitted, the client should say “Stamp could not be sent yet” and offer a retry. It must not claim that the community state changed. If the engine is delayed after successful submission, the personal acknowledgement remains visible while the community label indicates that shared analysis is catching up.

### 9.7 Why Moment Stamp exists

Chat reactions are ambient and difficult to interpret. Moment Stamp creates a clear, low-friction signal of memory intent while preserving the engine’s ability to combine it with broader reaction, alignment and quality evidence.

## 10. Live Hype Pulse

### 10.1 Purpose

Live Hype Pulse communicates current community energy without overwhelming the viewer or implying that energy alone equals consensus.

### 10.2 States

| State | Audience copy | Visual treatment |
|---|---|---|
| Quiet | “The stream is calm” | Neutral, low motion |
| Emerging | “A moment may be forming” | Soft pulse |
| Building | “The community is aligning” | Rising accent |
| Peak | “Strong shared energy” | Bounded highlight |
| Cooling | “That moment is settling” | Reduced emphasis |
| No signal | “Listening for a shared moment” | Honest empty state |

### 10.3 Behaviour

The pulse should not change for every raw event. It should use a smoothed engine value and update when a meaningful state or trend changes. The companion can use a compact animated indicator, but the label must remain the primary interpretation.

### 10.4 Why pulse is separate from confidence

A session can have high energy without a confirmed memory. Showing both pulse and confidence teaches the viewer the product’s central idea: activity is an input, while agreement is the thing the community is trying to establish.

## 11. Community Confidence

### 11.1 Purpose

Community Confidence explains how reliable the current collective signal is. It is confidence in the evidence, not a claim about the objective quality of the stream content.

### 11.2 Plain-language bands

| Band | Copy | Meaning |
|---|---|---|
| Insufficient | “Not enough signal yet” | Too little evidence |
| Emerging | “A possible moment is forming” | Early coherent response |
| Building | “The community is starting to align” | Independent agreement increasing |
| Strong | “Broad agreement is forming” | Good highlight candidate |
| Confirmed | “Shared memory confirmed” | Community decision retained |

### 11.3 Evidence display

The audience does not need a full score breakdown, but it should see enough evidence to trust the result:

- number or range of independent viewers;
- time-window description;
- whether momentum is rising or cooling;
- a limitation such as “sample still small” or “activity is concentrated”.

### 11.4 Privacy-safe counts

The product may show a rounded count or phrase such as “Several independent viewers” when exact counts could expose sensitive audience behaviour. The engine can retain exact internal counts while the presentation contract chooses the least revealing useful representation.

### 11.5 Why confidence bands

Live evidence is incomplete and changes over time. Confidence bands are easier to understand than uncalibrated percentages and allow the system to communicate uncertainty without making the experience feel broken.

## 12. Moment Detail

### 12.1 Purpose

Moment Detail gives a viewer who wants more context an inspectable explanation of how a candidate reached its current state.

### 12.2 Content

- stream timestamp;
- current state and confidence band;
- community-level evidence summary;
- reason list;
- limitations;
- whether the moment is confirmed;
- optional streamer acknowledgement;
- link or affordance to the Memory Timeline.

### 12.3 Content restrictions

Do not expose anonymous IDs, personal participation history or a list of individual stamps. Do not display raw event volume without context. If event count is shown, pair it with independent participation so viewers do not mistake activity for agreement.

### 12.4 Example

> **03:04 — Shared memory confirmed**  
> Several independent viewers reacted within the same short window, and interest persisted after the initial burst.  
> Limitation: audience coverage is estimated for this session.

## 13. Memory Timeline

### 13.1 Purpose

Memory Timeline lets viewers see the session as a sequence of community-recognised moments rather than a stream of raw reactions.

### 13.2 Views

- **Live:** recent and active candidates first.
- **Chronological:** moments in stream order.
- **Memories:** confirmed moments only.

The initial prototype may implement Live and Memories first. The view label must make ranking semantics clear.

### 13.3 Card content

Each card includes a timestamp, state, confidence label, short reason and optional stamp status. Confirmed cards receive a stable memory marker. A card can be expanded without leaving the stream companion.

### 13.4 Update behaviour

- Update existing moments in place.
- Do not reset the viewer’s scroll position on each engine update.
- Avoid moving a card for insignificant score changes.
- Highlight a confirmation transition once, then settle.
- Keep confirmed moments after live activity cools.

### 13.5 Why a timeline

The product’s output is memory, and memory is temporal. A timeline lets the community see not just what is exciting now but what the stream collectively chose to retain.

## 14. Shared Memories

### 14.1 Purpose

Shared Memories is the durable audience-facing view of confirmed moments from the session.

### 14.2 Memory card

A Shared Memory card should include:

- session and stream context;
- timestamp;
- confirmation state;
- concise evidence summary;
- optional streamer acknowledgement;
- future affordance for clip or replay when available.

### 14.3 Empty state

> No shared memories yet. Keep watching and stamp the moments that matter to you.

This copy encourages contribution without implying that the audience is obligated to interact.

### 14.4 Confirmation semantics

A memory is confirmed by the Consensus Engine, not by the number of people who open or view the card. Viewing a Shared Memory must not increase its consensus score. Future reactions can be added as related feedback but should not rewrite the original confirmation without an explicit engine policy.

## 15. Personal Participation and Privacy

### 15.1 Anonymous identity

The prototype uses an anonymous session-scoped participant ID only to enforce independence and repeat-action rules. The audience UI must not expose this ID or allow viewers to infer it from public counts.

### 15.2 Data minimisation

The client should send only data necessary for the moment stamp: session, target time, anonymous participant context, source and schema version. It should not send message content, unrelated browsing data or unnecessary profile information.

### 15.3 No individual leaderboard

The product is about collective memory, not competitive participation. Do not show “top stampers”, individual streaks or public counts by viewer. Such features would encourage spam and conflict with the community-first principle.

### 15.4 Future account support

If accounts are added later, identity may support personal bookmarks and preferences, but community consensus should continue to use an independently governed contribution model. Account status, spending and follower count should not automatically increase consensus weight.

## 16. Anti-spam and Fairness

### 16.1 Product behaviour

Repeated stamps from one viewer are capped within a moment window. The companion should acknowledge that the viewer’s signal is already represented rather than encourage more taps. A concentrated burst may show high activity but lower confidence.

### 16.2 Viewer-facing language

Use neutral language such as:

> “Your stamp is already counted for this moment.”

Avoid accusations such as “spam detected” in the public experience. Internal diagnostics can retain reason codes like `duplicate_heavy` or `participant_concentration_high`.

### 16.3 Fairness requirements

- A viewer’s first valid stamp should be treated consistently.
- Unknown identity must not increase independent-participant count.
- A high reaction rate is not automatically malicious.
- No hidden social status weighting in the prototype.
- Confidence limitations should be explainable without exposing private data.

### 16.4 Why this matters

If viewers can inflate a moment by repeating one action, the product stops measuring agreement. Anti-spam is therefore a trust requirement for the audience experience, not merely an operational feature.

## 17. Visual and Interaction Design

### 17.1 Mobile-first layout

The default layout is a single-column companion with the following order:

1. Session status.
2. Live Hype Pulse.
3. Moment Stamp.
4. Current confidence and active moment.
5. Memory Timeline.
6. Shared Memories.

The primary action should remain reachable without scrolling when a live moment is active.

### 17.2 Visual language

| Concept | Treatment |
|---|---|
| Quiet | Neutral surface and minimal motion |
| Emerging | Cool accent and soft pulse |
| Building | Warm accent and rising indicator |
| Strong | Clear highlight with evidence badge |
| Confirmed | Stable memory marker |
| Limitation | Muted warning with explanatory text |

Colour must never be the only state signal. Labels and icons should remain understandable in grayscale.

### 17.3 Feedback states

- **Ready to stamp:** clear primary control.
- **Stamp submitted:** local confirmation and disabled duplicate action for the active window.
- **Community building:** shared state update with evidence.
- **Confirmed:** memory marker and confirmation copy.
- **Submission delayed:** retry affordance without false success.
- **Session ended:** browse memories and review state.

### 17.4 Motion and sound

The prototype should use visual motion only and should not introduce unexpected audio. Motion is bounded and optional. Reduced-motion mode replaces pulses and transitions with static labels and state icons.

### 17.5 Accessibility

- Keyboard access to Moment Stamp, details and timeline navigation.
- Visible focus indicator.
- Screen-reader label for stamp status and community confidence.
- Sufficient contrast for text and state badges.
- No interaction dependent on a precise gesture or colour perception.
- Relative timestamps paired with stream-time labels.
- Live updates announced selectively so screen readers are not overwhelmed.

## 18. Empty, Error and Edge States

### No current signal

> Hype Studio is listening. Stamp a moment when something feels worth remembering.

### One-person signal

> You marked this moment. More community signal is needed before it becomes shared.

### High activity, low agreement

> Lots of activity, but reactions are concentrated. Community confidence remains limited.

### Engine delay

> Your stamp was recorded. Shared analysis is catching up.

### Session ended

> The session has ended. Explore the memories the community confirmed.

### No memories

> This session has no confirmed shared memories yet.

### Competing moments

Show multiple candidates without implying that only one can matter. The ranking may identify a current leader while the timeline preserves both coherent moments.

## 19. Demo Requirements

### 19.1 Recommended demo sequence

1. Open the companion in a quiet state.
2. Show the Moment Stamp as the viewer’s simple contribution.
3. Submit one stamp and distinguish personal confirmation from community confidence.
4. Add independent simulated viewers and show the Live Hype Pulse building.
5. Demonstrate repeated activity from one viewer without confirmation.
6. Add broad aligned reactions and show Shared Memory confirmation.
7. Open the Memory Timeline and Shared Memories view.

### 19.2 Determinism

The simulator must provide named, repeatable scenarios. The audience client should not rely on random local events. A presenter must be able to reproduce the same transition from “You marked this” to “The community is aligning” to “Shared memory confirmed”.

### 19.3 Demo narrative

The audience is not being asked to “vote for the best moment”. It is being invited to participate in remembering. The demo should make that difference visible through language, counts, confidence and the eventual shared-memory card.

## 20. Functional Requirements

### FR-1 Session state

The companion must show whether the session is live, waiting, delayed or ended.

### FR-2 Moment Stamp

The viewer must be able to stamp the current moment with one primary action.

### FR-3 Personal acknowledgement

After submission, the companion must immediately show that the viewer’s stamp was recorded or explain that submission is delayed.

### FR-4 Community state

The companion must display engine-provided Hype Pulse and Community Confidence without recalculating them.

### FR-5 Explanation

Active and confirmed moments must show at least one community-level evidence reason and any material limitation.

### FR-6 Timeline

The companion must show active and/or confirmed moments in a stable timeline.

### FR-7 Shared Memories

The companion must provide a view of confirmed session memories.

### FR-8 Repeat protection

The companion must not encourage repeated stamps that cannot increase independent agreement.

### FR-9 Privacy

The companion must not expose individual participant IDs or public viewer rankings.

### FR-10 Accessibility

Primary actions and state information must work with keyboard navigation, screen readers and reduced motion.

## 21. Non-functional Requirements

### Responsiveness

Local stamp feedback should appear immediately. Community state updates should render promptly after engine publication in the prototype.

### Stability

Live updates must not unexpectedly move focus, reset scroll or reorder the entire timeline for minor changes.

### Maintainability

Components should use named read-model fields and shared state vocabulary. Consensus thresholds and event logic must not be duplicated in the client.

### Privacy

Only session-scoped anonymous participation data required for deduplication should be sent or rendered.

### Portability

The companion should work in a narrow mobile viewport and a desktop browser beside the stream.

### Explainability

Community state changes must remain traceable to structured engine reasons, even if display copy is simplified.

## 22. Acceptance Criteria

The Audience Experience is acceptable for the prototype when:

- [ ] A viewer can understand the purpose of Moment Stamp without instructions.
- [ ] A stamp produces immediate personal feedback.
- [ ] Personal feedback is distinct from community confirmation.
- [ ] A single viewer cannot confirm a moment through repeated stamps.
- [ ] Independent aligned reactions update one shared moment.
- [ ] Hype can rise while confidence remains limited.
- [ ] A confirmed moment appears in Shared Memories.
- [ ] Cooling activity does not remove a confirmed memory.
- [ ] Evidence and limitations are shown in plain language.
- [ ] No viewer identity or public leaderboard is exposed.
- [ ] Submission delay and engine delay have honest states.
- [ ] Audience and Streamer surfaces show the same moment ID and lifecycle state.
- [ ] Live updates do not reset focus or scroll unexpectedly.
- [ ] Keyboard, screen reader and reduced-motion behaviour are supported.
- [ ] Quiet, one-person, noisy, confirmed and ended-session scenarios are demonstrable.

## 23. Design Rationale

Moment Stamp is deliberately simpler than a chat reaction because the product needs an interpretable signal of memory intent. A viewer should not need to write a message or understand scoring to participate. One clear action creates a canonical event, and the engine determines how that event contributes to a shared decision.

Personal and community state are kept separate because immediate feedback and collective certainty happen on different timelines. “You marked this” is a guaranteed local fact after successful submission. “The community agreed” requires evidence from independent participants and quality checks. Combining the two would create false certainty and encourage viewers to interpret their own action as proof.

The audience surface uses confidence bands and plain language because uncalibrated percentages create an illusion of precision. The viewer needs to know whether a moment is forming, strengthening or confirmed; they do not need a scientific-looking number whose meaning has not been validated.

Privacy is part of the experience rather than a later implementation concern. Showing individual stamps or rankings would change participation into competition and encourage repeated activity. Anonymous aggregate evidence is enough to make the community visible while protecting individual viewers.

The companion does not show every event because raw activity is not the product output. A timeline of fused moments is more useful, more understandable and more aligned with the promise of shared memory.

The Audience Experience remains presentation-only because the product needs one community truth across all surfaces. This makes the prototype easier to test, protects the engine from client drift and allows the eventual event source to change without changing the user experience contract.

## 24. Future Extensions

### Personal bookmarks

Allow viewers to save private moments that mattered to them even when the community did not reach confirmation. Personal memory must remain visibly separate from Shared Memories.

### Reactions on confirmed memories

Add lightweight responses to a confirmed memory without allowing those responses to silently rewrite the original consensus decision.

### Mobile companion

Provide a dedicated mobile experience with stream synchronisation, accessible stamping and background-safe update behaviour.

### Chat integration

Allow a viewer to stamp from a supported chat command or extension while preserving the canonical event contract and rate limits.

### Cross-session memories

Let a community browse memories across streams, preserving session provenance and distinguishing historical popularity from current consensus.

### Localisation

Translate confidence language, timestamps and accessibility labels while keeping reason codes stable internally.

### Community controls

Future communities may configure stamp cooldowns, visibility and memory retention, but configuration must not undermine independent participation or explainability.

### Replay and review

Allow viewers to revisit confirmed timestamps after a stream, with future media links when the streamer approves clips.

## Appendix A — Audience Read Model Example

```json
{
  "sessionId": "session_demo_01",
  "sessionState": "live",
  "viewerState": {
    "anonymousParticipantId": "session-scoped",
    "stampedMomentIds": ["moment_184200"]
  },
  "hypePulse": {
    "state": "building",
    "label": "The community is aligning",
    "trend": "rising"
  },
  "activeMoment": {
    "momentId": "moment_184200",
    "timestampLabel": "03:04",
    "state": "building",
    "confidenceBand": "strong",
    "independentParticipantLabel": "Several independent viewers",
    "reasons": [
      "Reactions are clustered in the same short window",
      "Momentum has increased across several intervals"
    ],
    "limitations": [
      "The eligible audience size is estimated"
    ],
    "viewerHasStamped": true
  },
  "sharedMemories": [],
  "lastUpdatedAt": "2026-07-28T10:15:12.000Z"
}
```

## Appendix B — Audience Intent Catalogue

| Intent | Meaning | Engine effect |
|---|---|---|
| `moment.stamp` | Viewer marks a stream time | Creates canonical evidence event |
| `moment.details_requested` | Viewer opens evidence | Read-only presentation action |
| `timeline.view_changed` | Viewer changes timeline mode | Local presentation action |
| `memory.opened` | Viewer opens a Shared Memory | Read-only presentation action |
| `stamp.retry_requested` | Viewer retries delayed submission | May create one valid event if not duplicated |

## Appendix C — Recommended Copy Rules

- Say “you marked this” for personal acknowledgement.
- Say “the community is aligning” for building consensus.
- Say “shared memory confirmed” only after engine confirmation.
- Say “independent viewers” rather than “votes”.
- Say “community confidence” rather than “truth score”.
- Say “activity is concentrated” rather than accusing viewers of abuse.
- Say “review candidate” rather than “clip” until a streamer approves media.
- Never imply that a viewer is required to stamp or that one stamp guarantees confirmation.

