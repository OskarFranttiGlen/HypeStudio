# Hype Studio

**Let the community do the remembering.**

Hype Studio listens to the community instead of analysing video frames. It detects moments where the
audience collectively agrees that something memorable just happened, visualises the stream's hype in
real time, and builds a persistent memory timeline. After the stream, the streamer immediately knows
the best clip candidates.

Two standalone HTML files. No build step, no backend, no frameworks — open them in a browser.

| File | Side | What it is |
| --- | --- | --- |
| [overlay.html](overlay.html) | Streamer | Live companion overlay + **AI Engagement Coach** |
| [review.html](review.html) | Streamer | Post-stream review — clip candidates and the full memory timeline |
| [viewer.html](viewer.html) | Audience | Viewer companion — stamp a moment, watch the community agree |
| [arena.html](arena.html) | Audience | Simulated Kick watch page + **The Live Arena Canvas** overlay |

### Two-sided loop

The streamer surfaces turn community consensus into clip candidates. The audience surface is where
that consensus comes from. Same moments, same lifecycle vocabulary, two different jobs:

```
viewer.html   →  moment.stamp intents  →  Consensus Engine  →  overlay.html / review.html
   ^                                                                      |
   └──────────── shared memories the community can revisit ───────────────┘
```

Every surface links to the others, so you can demo the full circuit.

## Demo script (about 90 seconds)

1. Open **overlay.html**. The stream is already running; Hype Studio starts listening.
2. Watch the loop play out on its own: *normal stream → chat becomes active → community reacts →
   hype rises → **Community Moment Detected** → timeline spike*. It repeats continuously.
3. Press **`M`** to force a moment immediately if you don't want to wait, or **`3×`** speed in the
   top bar to compress the loop.
4. Hover any spike on the **Memory Timeline** to see why the community agreed.
5. Hit **⭐ Stamp This Moment** (or **`S`**) — simulated viewers pile on: *"42 viewers stamped this moment."*
6. Click **End stream & review** (or **`R`**) for today's best moments, then **Open full post-stream review**.

The overlay writes each detected moment to `localStorage`, so **review.html** shows the session you
just ran. Opened on its own with no session stored, it falls back to a simulated example and says so.

## How a "moment" is decided

Everything is simulated with timers, but the model behind it is the actual product argument.

- **Weighted signals.** Every chat message, follow, gift sub, raid and emote burst carries a weight
  by viewer class — Moderator +5, VIP +4, Subscriber +3, Regular +2, New viewer +1. The weights are
  shown in the UI on purpose: consensus has to be explainable.
- **Hype.** Weighted signal-per-second becomes pressure, pressure drives a raw hype value, and a
  14-sample **moving average** smooths it into the gauge (Calm → Warm → Hot → Wild → Legendary).
- **Detection at the crest, not the crossing.** Crossing 85 isn't enough — hype must hold above the
  threshold and stop rising before a moment fires, so it's graded on what the community actually did.
- **Confidence is mostly consensus.** The dominant term is how many *different* viewer classes
  reacted inside the same window, not how loud the chat got. One person spamming can't manufacture a
  moment. Moments are graded Hot (68–83%), Wild (84–92%), Legendary (93%+).
- **Reason.** Each signal type is scored against how common it normally is, so a raid or a gift burst
  can out-rank raw chat volume and the explanation names the real cause.

## Audience companion (viewer.html)

Built to `docs/specs/PRD_Audience.md`, using the vocabulary defined in
`docs/specs/Community_Consensus_Engine_PRD.md`.

**The architecture is the point.** The file has two layers with a hard boundary:

- `ConsensusEngine` owns every rule — independence, confidence bands, lifecycle transitions,
  quality annotations, confirmation — and publishes a read model.
- `Companion` is presentation only. It renders named read-model fields and emits `moment.stamp`
  intents. It never counts a stamp or derives a band.

Open the **Engine read model** panel to watch the contract update live, and **Engine configuration**
to see every threshold in one versioned object. The client restates none of those numbers.

**Demo it with the named scenarios** (deterministic — no random local events, per PRD §19.2). Run
them top to bottom for the full narrative:

| Scenario | What it proves |
| --- | --- |
| Quiet stream | An honest empty state; no invented activity |
| You stamp first | Personal acknowledgement ≠ community agreement |
| Emerging moment | Three independent viewers open a candidate |
| Consensus build | Breadth + persistence move emerging → building → strong |
| Confirmed memory | Only the engine confirms; the memory then survives cooling |
| Concentrated noise | **Hype peaks while confidence refuses to follow** |
| Cooling moment | Live emphasis drops, historical evidence stays |
| Competing moments | Two windows stay distinct and are never merged |
| Engine delay | "Your stamp was recorded. Shared analysis is catching up." |
| Submission failure | "Stamp could not be sent yet" + retry, with no false success |
| Session ended / No memories | Both endings stated plainly |

Design decisions worth pointing at during a demo:

- **Personal state is blue, community state is green.** "You marked this" can never be mistaken for
  "the community agreed" — they are different colours, different components, different copy.
- **Repeat taps cannot buy consensus.** One participant contributes once to the independent count;
  extra taps raise activity only and get the neutral line "Your stamp is already counted for this
  moment." No accusation, no punishment.
- **No leaderboard, no identities, no exact counts.** The engine reports privacy-safe phrases
  ("Several independent viewers") and keeps precise numbers internal.
- **Colour is never the only signal** — every state carries a glyph and a text label, readable in
  grayscale.

## AI Engagement Coach (in overlay.html)

The dashboard shifted from telling the streamer *what is happening* to recommending *what to do next*:

```
Audience → Chat → AI analysis → Suggested Actions → Streamer responds
                                                          ↓
              Community Affinity rises  ←  Audience reacts
```

**Suggested Actions** always shows 2–4 live recommendations, each with an icon, title, one-sentence
reason, confidence %, priority and an urgency countdown ("Best within 20s"). 15 action types are
implemented as rules — celebrate, thank followers, highlight a viewer, answer repeated questions,
start a poll, ask a question, share a story, explain gameplay, slow down, clip it, react to a trending
topic, giveaway, emoji spam, invite predictions, read comments aloud.

Three behaviours make it feel like a producer rather than a list:

- **Urgent suggestions preempt the queue.** A peak-moment opportunity evicts the weakest card on
  screen instead of waiting for a free slot, and pulses when it lands.
- **Stale suggestions retire themselves.** If a card's reason stops being true, it withdraws. A coach
  still saying "conversation is dropping" while chat explodes is worse than a silent one.
- **The audience answers back.** Acting on a suggestion produces real replies in chat, then affinity
  moves — so the loop visibly closes instead of just being asserted.

**Community Affinity** is the metric being optimised, not hype. It rises when you act on
recommendations, falls when questions go unanswered or you stay heads-down, and shows a six-factor
breakdown (responding, thanking, highlighting, asking, conversation, resonance) so it can't be
mistaken for another sentiment score. Passive streaming drifts it down ~5%/min; that pressure is the
point.

Two supporting signals were added because the recommendations reason over them: **Audience Sentiment**
and **Trending Topics**. All pre-existing widgets are untouched — the old "Community Affinity" panel
was renamed **Affinity Weights** (it explains how consensus is *counted*) to free the name for the new
metric.

Demo it: press **`M`** to make chat suddenly excited. Hype climbs → sentiment goes Very positive →
a HIGH-priority "Celebrate this moment" card pulses in → click **Do It** → chat thanks you back and
Affinity ticks up.

## The Live Arena Canvas (arena.html)

Built to `Live_Arena_Canvas_PRD.md`. A simulated Kick watch page — top bar, channel rail, 16:9
player, channel bar, live chat — with the Arena Canvas composited over the player, which is what a
viewer actually sees (the streamer runs it as an OBS browser source, so it is burned into the video).

Three skins off one engine, switchable from the dashboard (**press `H`** to show/hide it):

| Mode | Skin | Crowd mechanic |
| --- | --- | --- |
| Gaming & Sports | Kinetic Energy Reactor | Chat velocity → baseline / overdrive / supernova arcs |
| Casino & Betting | Tug-of-War Risk Matrix | `#WIN` vs `#RIP` slide the divider; big gifts fire a shockwave that pushes it back |
| Chat & IRL | Generative Ambient Lounge | Typed emojis float up and dissolve; gifts drop fuel logs that grow the campfire |

Switching modes switches the whole channel — streamer, title, category, chat vocabulary and video
palette — so you can see one engine adapt to three genres. **Tour all 3** runs the sequence hands-free.

**Crowd agency is real, not a button demo.** Type in the chat box: emojis you send drift up the
stream in IRL mode, `#WIN` / `#RIP` you type move the tug-of-war line, and anything you send adds to
chat velocity and therefore to hype. The dashboard buttons are just a second way in.

Notes on the implementation:

- The engine (`hypeScore`, `sentimentRatio`, `massAccumulation`) is driven by **simulated chat**, not
  only by buttons — hype comes from real messages-per-second off the chat stream.
- Chat is **batched on a 100ms flush** rather than re-rendering per message (PRD §2), so a 40-message
  burst costs one update, not forty.
- The 1920×1080 design space is preserved and scaled **uniformly** into the player rect, so nothing
  stretches at any window size, in theater mode, or on a retina display.
- Everything outside an effect stays fully transparent — the arena reacts, it never occludes the video.

## Notes

- Vanilla HTML/CSS/ES6. Inter + JetBrains Mono from Google Fonts, with system-font fallbacks; icons
  are inline SVG, so both files work offline.
- Responsive: three columns on desktop, stacking down to a single column on mobile.
- Respects `prefers-reduced-motion` (animations reduced, confetti suppressed).
- Keyboard: `S` stamp · `M` force a moment · `R` review · `Esc` close.
- All numbers, chat and viewer activity are fake. Nothing analyses video.
