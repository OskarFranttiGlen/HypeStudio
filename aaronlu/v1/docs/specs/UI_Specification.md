# Hype Studio UI Specification

**Product:** Hype Studio  
**Surfaces:** Streamer Companion Overlay and Audience Companion  
**Status:** Shared interface baseline  
**Implementation target:** HTML, CSS and vanilla JavaScript prototype  
**Related documents:** [PRD Streamer](PRD_Streamer.md), [PRD Audience](PRD_Audience.md), [Community Consensus Engine PRD](Community_Consensus_Engine_PRD.md)

## 1. Purpose

This document defines the shared UI language for Hype Studio. It describes the visual system, information hierarchy, component contracts, interaction states, motion behaviour, responsive layouts, accessibility requirements and content rules used by the Streamer and Audience experiences.

The goal is not to create two unrelated interfaces. Both surfaces represent the same engine-produced reality: a community signal can be insufficient, emerging, building, strong, confirmed, cooling or archived. The Streamer Overlay prioritises glanceable decisions and review. The Audience Companion prioritises participation and shared understanding. They may differ in density and action placement, but they must not disagree about the meaning of a moment.

## 2. Design Goals

- Make community consensus understandable within seconds.
- Distinguish activity, hype and agreement visually and verbally.
- Keep the primary action obvious on each surface.
- Make uncertainty visible without making the product feel broken.
- Use stable layouts during live updates.
- Support compact streamer overlays and mobile audience views.
- Provide accessible alternatives for every colour, motion and time cue.
- Create a visual system that can be implemented without a framework.

## 3. Non-goals

- Defining a complete brand identity outside the Hype Studio product surfaces.
- Prescribing a final production CSS architecture.
- Designing platform-specific controls for Twitch, YouTube or OBS.
- Defining engine scoring, confidence thresholds or ranking algorithms.
- Using visual intensity to hide weak evidence.
- Creating public viewer leaderboards or competitive participation surfaces.

## 4. Design Principles

### 4.1 Evidence before spectacle

Hype Studio is a live product, but it should not look like an alarm system. A bright treatment is justified by a meaningful engine state, not by every incoming event. The UI should make the reason for attention legible.

### 4.2 Shared state vocabulary

The same state must use the same label, icon meaning and semantic colour across surfaces. The Streamer Overlay may say “Acknowledge moment” while the Audience Companion says “You marked this”, but both should show the same underlying confidence band.

### 4.3 Calm by default, expressive at the right moment

Most of a stream is not a confirmed memory. The default interface should be calm and low contrast. Emphasis increases progressively as independent, aligned evidence grows.

### 4.4 Numbers support language

Scores and counts are useful for inspection, but they should not be the first interpretation. “The community is aligning” communicates more than an unexplained value of 82. Numbers are shown with context and accessible labels.

### 4.5 Live updates preserve orientation

The UI should update cards in place, protect focus and preserve scroll position. A viewer or streamer should not lose their place because a new event arrived.

### 4.6 Intentional participation

Moment Stamp is a deliberate action, not a gamified button. Its feedback should acknowledge contribution without encouraging repeated taps or implying that one stamp confirms a memory.

## 5. Information Architecture

### 5.1 Shared hierarchy

```mermaid
flowchart TB
  Status[Session status]
  Current[Current community state]
  Moment[Active moment]
  Evidence[Evidence and limitations]
  Timeline[Memory timeline]
  History[Shared memories / Best Moments]

  Status --> Current --> Moment --> Evidence --> Timeline --> History
```

The first screen should answer:

1. Is the session live and receiving updates?
2. What is the community doing now?
3. Which moment deserves attention?
4. Why does the system believe that?

### 5.2 Surface priorities

| Surface | Primary action | Primary information | Secondary information |
|---|---|---|---|
| Streamer Overlay | Acknowledge / review | Active candidate and reason | Timeline, Best Moments |
| Audience Companion | Moment Stamp | Current pulse and confidence | Timeline, Shared Memories |

### 5.3 Density modes

The same components should support three density modes:

- **Compact:** one main state, one action and minimal context.
- **Standard:** current state, active moment, evidence and timeline.
- **Review:** expanded timeline, details and historical memory context.

Density changes layout and visibility, not the underlying semantics.

## 6. Visual Language

### 6.1 Overall character

Hype Studio should feel focused, modern and quietly energetic. Use a dark foundation suitable for streaming environments, restrained surfaces and accent colour that intensifies as community confidence grows. Avoid visual noise associated with generic dashboards, casino-like reward systems or chat overlays.

### 6.2 Semantic state palette

The following values are conceptual tokens. Final values should be tuned for contrast and the target display.

| Token | Meaning | Suggested role |
|---|---|---|
| `state.quiet` | No meaningful signal | Neutral text and surface |
| `state.emerging` | Possible moment | Cool blue or violet accent |
| `state.building` | Agreement increasing | Warm amber accent |
| `state.strong` | Broad candidate | Bright orange or coral accent |
| `state.confirmed` | Shared memory | Stable mint or green accent |
| `state.cooling` | Live energy declining | Muted violet or slate |
| `state.limitation` | Important constraint | Soft amber warning |
| `state.error` | Action or data failure | Accessible red with text |

Colour is never the sole carrier of meaning. Every state also has a label, icon, shape or structural treatment.

### 6.3 Surfaces

Use three primary surface levels:

- **Base:** overall application background.
- **Raised:** cards and active content.
- **Emphasised:** Featured Moment or confirmed memory.

Surface contrast should create hierarchy without requiring heavy borders around every element.

### 6.4 Typography

Typography should favour quick scanning:

- **Display:** current Hype Pulse or featured state when space permits.
- **Heading:** component and section titles.
- **Label:** state, confidence and timestamp labels.
- **Body:** explanation and limitation text.
- **Caption:** secondary metadata and update context.

Avoid all-caps paragraphs. Use sentence case for confidence and action labels.

### 6.5 Iconography

Icons should be simple, geometric and understandable at small sizes. Recommended semantic forms include:

- pulse or waveform for Hype Pulse;
- spark or rising mark for Emerging and Building;
- group or connected dots for independent community evidence;
- memory marker or bookmark for Confirmed;
- clock or settling line for Cooling;
- information icon for limitations.

An icon must reinforce a visible text label rather than replace it in critical states.

## 7. Design Tokens

### 7.1 Token categories

The prototype should centralise tokens so both surfaces use the same values:

- colour;
- spacing;
- radius;
- typography;
- elevation;
- motion duration;
- focus ring;
- component density.

### 7.2 Spacing scale

Use a small predictable scale rather than arbitrary values:

| Token | Intended use |
|---|---|
| `space-1` | Icon-to-label and tight inline gaps |
| `space-2` | Compact card padding |
| `space-3` | Standard control gap |
| `space-4` | Card section separation |
| `space-6` | Major component separation |
| `space-8` | Page or panel padding |

### 7.3 Radius and borders

Use modest rounded corners for cards and controls. A confirmed memory should not look like a different product through excessive decoration. Borders are used to clarify structure and focus, not as the primary source of hierarchy.

### 7.4 Focus token

Every interactive element must have a clearly visible focus ring that remains distinguishable from state accents. Focus must not be removed because the UI is intended to look minimal.

## 8. Shared Component Catalogue

### 8.1 `SessionStatus`

**Purpose:** Communicates whether the session is live, waiting, delayed, paused locally or ended.

**Required content:** state label, optional synchronisation detail and accessible status text.

**States:** `live`, `waiting`, `delayed`, `local-paused`, `ended`, `error`.

**Rule:** “Paused” must specify whether only visual updates are paused or engine processing is paused.

### 8.2 `HypeMeter`

**Purpose:** Shows current community energy.

**Required content:** bounded score when available, trend, state label and accessible description.

**Rule:** Do not show a prominent score without its state label. If evidence is insufficient, use a listening state rather than an alarming zero.

### 8.3 `HypePulse`

**Purpose:** Audience-oriented compact version of HypeMeter.

**Required content:** pulse state, plain-language label and optional trend.

**Rule:** It should not animate continuously in a way that implies every event is important.

### 8.4 `ConfidenceBadge`

**Purpose:** Displays the engine confidence band.

**Values:** `Insufficient`, `Emerging`, `Building`, `Strong`, `Confirmed`.

**Rule:** The badge label is more important than colour and must remain readable in compact mode.

### 8.5 `MomentCard`

**Purpose:** Presents one fused moment.

**Required content:** timestamp, state, confidence, evidence reason and relevant action.

**Optional content:** Hype Score, participant range, limitations, clip confidence and acknowledgement state.

**Rule:** A card represents one `momentId`. Raw events are never rendered as individual moment cards.

### 8.6 `MomentStampButton`

**Purpose:** Lets the audience mark a moment.

**States:** ready, submitting, stamped, unavailable, delayed.

**Rule:** After a valid stamp, show that the viewer has already contributed to the active window. Do not encourage repeated taps.

### 8.7 `ReasonList`

**Purpose:** Explains why a moment has its current state.

**Structure:** positive evidence first, limitations second.

**Rule:** Reasons must be grounded in structured engine output and use plain language.

### 8.8 `Timeline`

**Purpose:** Displays moments in live, chronological or memory view.

**Rule:** Stable IDs, stable scroll behaviour and explicit view labels are required.

### 8.9 `MemoryMarker`

**Purpose:** Shows that a moment is a confirmed shared memory.

**Rule:** Use stable emphasis after the confirmation transition; do not keep it flashing.

### 8.10 `Toast`

**Purpose:** Confirms a user intent such as a submitted stamp or acknowledgement.

**Rule:** A toast confirms the action request, not a downstream engine decision. “Stamp recorded” is valid; “Memory confirmed” is valid only from engine state.

## 9. State Visualisation

### 9.1 State matrix

| Engine state | Label | Emphasis | Motion | Primary meaning |
|---|---|---|---|---|
| `insufficient` | Not enough signal yet | Low | None or minimal | Wait for evidence |
| `emerging` | A possible moment is forming | Low-medium | One soft pulse | Early coherent signal |
| `building` | The community is aligning | Medium | Bounded rise | Agreement increasing |
| `strong` | Broad agreement is forming | High | One transition | Strong candidate |
| `confirmed` | Shared memory confirmed | Stable-high | One confirmation transition | Community decision retained |
| `cooling` | Moment is settling | Medium-low | Fade once | Live momentum declining |
| `archived` | Archived memory | Stable | None | Historical session record |

### 9.2 Hype versus confidence

The UI must be able to represent these combinations:

- high Hype, low confidence: high activity but concentrated or noisy;
- moderate Hype, strong confidence: broad but calm agreement;
- high Hype, strong confidence: active community moment;
- low Hype, confirmed memory: historical moment after live energy cooled.

These combinations are not contradictions. The layout should use separate labels or regions instead of combining them into one overloaded visual signal.

### 9.3 Transition treatment

When a state changes, update the label and accessible text immediately. Use motion only to draw attention to the transition. After the transition, the component must settle into a stable state so the user can read it.

## 10. Streamer Overlay Layout

### 10.1 Standard layout

```mermaid
flowchart TB
  Header[SessionStatus]
  Meter[HypeMeter]
  Featured[Featured MomentCard]
  Companion[AI Companion]
  Timeline[Live Timeline]
  Review[Best Moments]

  Header --> Meter --> Featured
  Featured --> Companion
  Featured --> Timeline --> Review
```

### 10.2 Compact mode

Show only SessionStatus, HypeMeter, Featured Moment and one primary action. Details can open in a panel or expanded state. Compact mode must retain state label, confidence and reason summary.

### 10.3 Standard mode

Show current meter, featured candidate, AI Companion summary and a scrollable timeline. Best Moments is accessible through a tab or secondary panel.

### 10.4 Review mode

Prioritise the timeline and Best Moments. Live pulse may remain visible but should not compete with historical confirmed memories.

### 10.5 Streamer action hierarchy

1. Acknowledge moment.
2. Open details.
3. Open Best Moments.
4. Pause local visual updates.

The UI should never offer “confirm memory” as a streamer action because confirmation belongs to the engine.

## 11. Audience Companion Layout

### 11.1 Standard mobile layout

```mermaid
flowchart TB
  Status[SessionStatus]
  Pulse[HypePulse]
  Stamp[MomentStampButton]
  Active[Active MomentCard]
  Timeline[Memory Timeline]
  Memories[Shared Memories]

  Status --> Pulse --> Stamp --> Active --> Timeline --> Memories
```

### 11.2 Primary action placement

Moment Stamp should appear near the current pulse and remain reachable while an active moment is available. It may be sticky on a narrow screen, but it must not obscure evidence or become a persistent pressure to interact.

### 11.3 Audience detail mode

Moment detail can expand inline or open as a bottom sheet. The viewer should return to the live state without losing their place in the timeline.

### 11.4 Shared Memories mode

Use stable cards with confirmed memory markers and timestamp context. Do not use the same bright treatment as a live peak; the purpose is reflection rather than urgent attention.

## 12. Interaction Patterns

### 12.1 Live update pattern

1. Receive a read-model update.
2. Compare update version by entity ID.
3. Update existing component state in place.
4. Animate only meaningful changes.
5. Announce selected changes to assistive technology.
6. Preserve focus and scroll.

### 12.2 Expand and collapse

Details should use accessible disclosure controls. Expanded content may include reasons, limitations and diagnostic metadata, but primary state remains visible in the collapsed card.

### 12.3 Button feedback

Every primary action has idle, hover or pointer, focus, pressed, submitting, success and unavailable states. Feedback should make clear whether the action was accepted locally or whether the engine has produced a new decision.

### 12.4 Tabs and views

Tabs such as Live, Timeline and Memories must expose the active view to assistive technology. Changing view must not change engine state. The active label should explain ranking semantics, for example “Live” versus “Confirmed memories”.

### 12.5 Errors

Inline errors should identify what failed and what the user can do. Avoid exposing stack traces or internal engine terminology. Developer diagnostics may provide additional reason codes separately.

## 13. Motion Specification

### 13.1 Motion purpose

Motion indicates:

- a new fused moment;
- a confidence-band change;
- a confirmation transition;
- a local action acknowledgement.

Motion must not exist solely to make the dashboard look active.

### 13.2 Recommended motion patterns

| Event | Motion |
|---|---|
| New emerging moment | Single soft entrance |
| Momentum building | Small bounded indicator change |
| Strong candidate | One accent transition |
| Confirmed memory | One confirmation highlight, then settle |
| Cooling | Gradual emphasis reduction |
| Stamp submitted | Button feedback and short confirmation |

### 13.3 Reduced motion

When reduced motion is preferred, remove continuous pulses, parallax and rapid transitions. Keep state changes visible through labels, icons, borders or static emphasis.

### 13.4 Timing

Use short, consistent durations for local interaction and slightly longer but bounded durations for state transitions. Avoid animation that delays the availability of a button or changes the order of content while the user is reading.

## 14. Accessibility Specification

### 14.1 Keyboard

- All controls are reachable in logical order.
- Focus is never removed during live updates.
- Acknowledgement and Moment Stamp have visible focus states.
- Timeline cards can be expanded without requiring a pointer.
- Escape closes detail panels or disclosures where appropriate.

### 14.2 Screen readers

Use concise live-region announcements for meaningful changes only. Examples:

- “New moment emerging at 03:04.”
- “Community confidence building.”
- “Shared memory confirmed at 03:04.”
- “Your moment stamp was recorded.”

Do not announce every Hype Score decimal update or every raw event.

### 14.3 Colour and contrast

State labels, icons and text remain understandable without colour. Focus rings and error states meet readable contrast requirements. Do not use red and green as the only distinction between cooling and confirmed.

### 14.4 Touch

Primary controls need an adequately sized touch target and sufficient spacing from neighbouring controls. Do not require a fast repeated gesture for participation.

### 14.5 Time and motion

Timestamp values have a readable format and are not communicated only through moving indicators. Users can disable or reduce motion.

## 15. Content and Copy Specification

### 15.1 Tone

Copy is concise, observant and community-centred. It should sound like a helpful companion, not an overexcited announcer or an opaque analytics system.

### 15.2 Preferred vocabulary

| Preferred | Avoid |
|---|---|
| Independent viewers | Votes, fans counted |
| Community confidence | Truth score |
| Shared memory | Viral guarantee |
| Moment candidate | Automatic clip |
| Building | Almost certain |
| Activity is concentrated | Users are cheating |
| Acknowledge | Confirm for the community |

### 15.3 Reason templates

Good reasons describe evidence:

- “9 independent viewers reacted within the same short window.”
- “Momentum increased across three intervals.”
- “The signal is broad but the sample is still small.”
- “Activity is concentrated, so confidence remains limited.”

Avoid unsupported interpretations:

- “Everyone loved this.”
- “This was objectively the best moment.”
- “The audience is definitely excited.”

### 15.4 Limitations

Limitations are displayed when they affect interpretation. They should be concise and neutral, for example “Eligible audience coverage is estimated” or “Sample size is still small.”

## 16. Responsive Behaviour

### 16.1 Breakpoint intent

Breakpoints should be selected by content fit rather than device names. The layout changes when the current hierarchy cannot remain readable.

### 16.2 Compact width

- Stack components vertically.
- Keep Moment Stamp or Acknowledge action visible.
- Collapse secondary evidence into disclosure.
- Use short labels but preserve confidence meaning.

### 16.3 Medium width

- Place Hype Meter beside or above the active moment.
- Keep timeline visible below.
- Use a side panel for details when space allows.

### 16.4 Wide width

- Allow active moment and AI Companion to sit beside the timeline.
- Keep Best Moments accessible without hiding live state.
- Avoid adding decorative panels that dilute the core hierarchy.

### 16.5 Orientation and resize

Live updates should survive viewport changes without resetting the current card or scroll position. If a panel is no longer available, move its content into an accessible disclosure rather than dropping it silently.

## 17. Loading, Error and Empty States

### Loading

Show a calm skeleton or listening state that does not resemble confirmed activity. Avoid fake score values during initialisation.

### No signal

> Hype Studio is listening for a shared moment.

### Activity without agreement

> Activity is high, but the signal is concentrated. Community confidence remains limited.

### Engine delayed

> Showing the last confirmed state while live analysis catches up.

### Session ended

> Session complete. Review the memories the community confirmed.

### No shared memories

> No shared memories yet. Moments will appear here when the community reaches confirmation.

## 18. Architecture and Data Contract

### 18.1 Presentation-only rule

UI components consume read models and dispatch intents. They do not calculate:

- independent participant counts;
- Hype Score;
- consensus state;
- confidence band;
- timeline ranking;
- clip confidence.

### 18.2 Component data example

```json
{
  "momentId": "moment_184200",
  "timestampLabel": "03:04",
  "state": "building",
  "confidenceBand": "strong",
  "hypeScore": 82,
  "independentParticipantLabel": "9 independent viewers",
  "reasons": [
    "Reactions are clustered in the same short window",
    "Momentum has increased across three intervals"
  ],
  "limitations": [
    "Eligible audience coverage is estimated"
  ],
  "streamerAcknowledged": false,
  "viewerHasStamped": true,
  "updateVersion": 14
}
```

### 18.3 Why the contract matters

A shared read model prevents the UI from becoming a second consensus engine. It also makes visual regression tests possible: the same fixture can render the Streamer and Audience versions and verify that their state labels agree.

## 19. Implementation Guidance

### 19.1 Component modularity

Use small modules with explicit render and update responsibilities. A component should receive data, render its state and emit user intents. It should not reach into another component’s internal state to infer business meaning.

### 19.2 Avoid magic numbers

Spacing, colours, animation durations and breakpoints should use named tokens. Engine thresholds belong to the engine configuration, not UI constants.

### 19.3 DOM update strategy

Prefer updating existing nodes for live moment changes. Stable keys based on `momentId` should preserve DOM identity, focus and transition behaviour.

### 19.4 Browser-only prototype

The prototype may use an in-process event bus and simulated read models. The UI should nevertheless consume the same shape that a future asynchronous provider would publish.

## 20. QA and Verification

### 20.1 Visual verification

Verify compact, standard and review layouts at representative viewport widths. Check that long reasons wrap without hiding the state label or primary action.

### 20.2 State verification

Render fixtures for every lifecycle state and important combinations of hype and confidence. Confirm that high activity with low confidence does not receive confirmed styling.

### 20.3 Interaction verification

- Submit a Moment Stamp.
- Repeat the same action.
- Receive delayed engine response.
- Expand details.
- Acknowledge a Streamer candidate.
- Change timeline view.
- Pause and resume local visual updates.

### 20.4 Accessibility verification

Test keyboard order, focus retention after live updates, screen-reader announcements, colour-independent state recognition and reduced-motion mode.

### 20.5 Content verification

Check that copy distinguishes personal acknowledgement from community confirmation and does not make claims unsupported by the engine reasons.

## 21. Acceptance Criteria

The shared UI specification is implemented successfully when:

- [ ] Streamer and Audience surfaces use the same lifecycle and confidence vocabulary.
- [ ] Hype and consensus have distinct visual and textual representations.
- [ ] Every highlighted moment includes evidence and material limitations.
- [ ] No state depends on colour alone.
- [ ] Live updates preserve focus and scroll position.
- [ ] New moments animate once and then settle.
- [ ] Confirmed memories remain visually stable after confirmation.
- [ ] Reduced-motion mode removes continuous pulses and rapid transitions.
- [ ] Primary actions are keyboard accessible and have visible focus.
- [ ] Screen readers receive meaningful state changes without raw-event noise.
- [ ] Compact layouts preserve state, confidence and primary action.
- [ ] Empty, delayed, noisy, cooling and ended-session states are designed.
- [ ] Components consume read models rather than duplicating engine logic.
- [ ] Reason copy is grounded in structured evidence.

## 22. Design Rationale

The UI uses one shared vocabulary because Hype Studio is one product with two experiences. If “strong” means one thing to the streamer and another to the audience, the community-memory promise becomes unreliable. Shared labels, semantic tokens and read models make the product coherent.

The visual system starts quiet and becomes expressive only as evidence strengthens. This protects users from notification fatigue and makes a confirmed memory feel meaningful. It also demonstrates the difference between a dashboard that reacts to activity and a product that interprets agreement.

Separate Hype and confidence treatments are necessary because the two concepts answer different questions. Hype communicates current energy; confidence communicates evidence reliability. Their visual separation lets the product show a lively but uncertain moment honestly.

Stable cards and update-in-place behaviour are more important than constant motion. Streamers need glanceable continuity, and viewers need to read reasons without losing their place. Motion is reserved for semantic transitions, then settles.

Accessibility is included in the core component contract because live state is inherently dynamic. A colour-only pulse or continuously updating live region would exclude users and create noise. Labels, focus management, reduced motion and selective announcements make the same information available through multiple channels.

The design keeps evidence visible but not overwhelming. A short reason summary builds trust in the primary view; expanded details support users who want to inspect the decision. This progressive disclosure reflects the different attention levels of streamers and audience members.

## 23. Future Extensions

### Theme customisation

Allow creators to change accent tokens and density while preserving state semantics, contrast and accessible labels.

### Localisation

Translate confidence language, timestamp formats, screen-reader announcements and empty states while keeping internal reason codes stable.

### Motion profiles

Offer default, reduced-motion and broadcast-safe profiles for different streaming environments.

### Component library

Extract shared components into a documented library once the prototype stabilises. The library should include state fixtures and accessibility examples.

### Rich media memory cards

Add approved thumbnails, replay links and clip previews without letting media decoration obscure the community evidence.

### Personalisation

Support viewer bookmarks and streamer layout preferences as separate presentation or personal-state layers rather than changes to consensus semantics.

## Appendix A — State and Copy Catalogue

| State | Streamer copy | Audience copy |
|---|---|---|
| Quiet | “Listening for community signal” | “Hype Studio is listening” |
| Emerging | “A possible moment is forming” | “A moment may be forming” |
| Building | “The community is aligning” | “The community is starting to align” |
| Strong | “Strong highlight candidate” | “Broad agreement is forming” |
| Confirmed | “Shared memory confirmed” | “Shared memory confirmed” |
| Cooling | “Moment is cooling” | “That moment is settling” |
| Archived | “Ready for review” | “Saved as a shared memory” |

## Appendix B — Component Checklist

- [ ] Every state has text, icon or structural treatment in addition to colour.
- [ ] Every interactive component has idle, focus, pressed, success and unavailable states.
- [ ] Live updates do not replace focused DOM nodes unnecessarily.
- [ ] Hype Score has a label and confidence context.
- [ ] Moment cards use stable `momentId` keys.
- [ ] Reasons and limitations are visible or accessible through disclosure.
- [ ] Moment Stamp distinguishes local acknowledgement from community confirmation.
- [ ] Confirmed memory treatment is stable after transition.
- [ ] Reduced motion is supported.
- [ ] Screen-reader announcements are selective and meaningful.

