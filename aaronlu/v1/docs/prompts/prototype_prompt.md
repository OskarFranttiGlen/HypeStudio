# Hype Studio Hackathon Prototype Prompt

Build a convincing browser-only Hype Studio prototype that demonstrates the community-memory loop end to end.

Follow every rule in [PROJECT_RULES.md](../PROJECT_RULES.md), especially the rules about Community Consensus, single ownership of business logic, explainable algorithms, animated UI states, privacy and future production readiness.

## Product story

Hype Studio listens to audience reactions during a livestream and identifies moments that the community collectively decides are worth remembering.

> Let the community do the remembering.

The prototype must demonstrate that the product measures agreement rather than merely counting activity.

## Required surfaces

### Streamer Overlay

Include:

- Session status;
- Hype Meter;
- Featured Moment;
- Live Timeline;
- AI Companion with evidence-based messages;
- Best Moments review view;
- Streamer acknowledgement action.

### Audience Companion

Include:

- Session status;
- Live Hype Pulse;
- Moment Stamp;
- Community Confidence;
- Memory Timeline;
- Shared Memories;
- Personal “you stamped this” feedback.

## Required architecture

Do not implement the prototype as UI-only fake state. Use this flow:

```text
Simulated events
  -> Canonical event ingress
  -> Event fusion
  -> Signal extraction
  -> Hype and Affinity
  -> Consensus and Confidence
  -> Timeline and read models
  -> Streamer and Audience UI
```

The Streamer and Audience clients must not calculate scores, confidence or consensus. The simulator must produce canonical events and use the real engine path.

## Required demo scenarios

### Quiet stream

Few events and no coherent moment. Show a calm listening state and no fabricated highlight.

### Emerging moment

Several early independent reactions create one emerging candidate. Show that a possible moment is forming but is not confirmed.

### Consensus build

Independent reactions arrive in an aligned window and momentum increases. Show rising Hype, Community Confidence and an evidence-based AI Companion message.

### Concentrated noise

Many events come from one participant or a small repeated group. Show high activity but limited independent agreement and reduced confidence.

### Confirmed shared memory

Broad, aligned and persistent reactions pass confirmation. Add the moment to Shared Memories and Best Moments with clear evidence.

### Cooling moment

Stop new events after confirmation. Reduce live emphasis while retaining the moment in the historical timeline.

## Required state vocabulary

Use these states consistently across the UI and engine read models:

- `insufficient`
- `emerging`
- `building`
- `strong`
- `confirmed`
- `cooling`
- `archived`

Use plain-language labels such as:

- “Not enough signal yet”
- “A possible moment is forming”
- “The community is aligning”
- “Broad agreement is forming”
- “Shared memory confirmed”
- “That moment is settling”
- “Saved as a shared memory”

## Required visual behaviour

- Every meaningful state change must have a visible transition or bounded animation.
- Provide a reduced-motion mode that replaces motion with static state changes.
- Do not flash for every raw event.
- Animate new moments once, then settle.
- Use labels and icons in addition to colour.
- Preserve scroll position and keyboard focus during live updates.
- Use stable cards keyed by `momentId`.

## Required explanations

Every highlighted moment must show evidence such as:

- number or range of independent viewers;
- temporal alignment;
- momentum or persistence;
- material limitations such as small sample or concentrated activity.

Do not write unsupported claims such as “everyone loved this” or “objectively the best moment”. The AI Companion must use structured reasons and deterministic fallback messages.

## Required interaction rules

### Moment Stamp

One viewer can contribute at most once to independent agreement within a moment window. After a valid stamp, show “You marked this moment”. Do not imply that the community has confirmed it.

### Streamer acknowledgement

Acknowledgement records that the streamer noticed a candidate. It must not increase community consensus or independent participation.

### Timeline

Update existing moment cards in place. Do not create one card per raw event. Keep confirmed memories after live momentum cools.

## Implementation constraints

- HTML, CSS and vanilla JavaScript only.
- No framework unless explicitly requested.
- No backend or external API.
- Simulated events only.
- Use ES6 modules and readable names.
- Centralise configuration and avoid magic numbers.
- Keep business logic in replaceable engine modules.
- Do not expose participant IDs in public UI.

## Demo acceptance checklist

- [ ] The prototype starts in an honest quiet state.
- [ ] A single stamp does not confirm a moment.
- [ ] Repeated actions by one participant do not multiply agreement.
- [ ] Aligned independent events form one candidate.
- [ ] Hype and Confidence can diverge.
- [ ] Noisy activity remains lower confidence.
- [ ] Confirmation adds a Shared Memory.
- [ ] Cooling retains historical memory.
- [ ] AI explanations cite structured evidence.
- [ ] Streamer and Audience surfaces share the same moment state.
- [ ] Empty, delayed, noisy and ended states are usable.
- [ ] Reduced motion and keyboard access work.

## Delivery expectation

Deliver a small but complete vertical slice that tells the product story. Prefer deterministic, explainable behaviour over a large number of shallow screens. At the end, report changed files, how to run the prototype, which scenarios are available and what remains intentionally out of scope.
