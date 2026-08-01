# Community Consensus Engine

## Purpose

Specify how Hype Studio determines whether the community collectively decided that a moment matters.

## Goals

- Preserve independent reactions before aggregation.
- Combine agreement, temporal coherence and signal quality.
- Expose progressive confidence rather than binary certainty.
- Produce stable, explainable moment decisions.

## Non-goals

- Inferring emotion from video or voice.
- Treating popularity as consensus.
- Using opaque AI output as the source of truth.
- Guaranteeing that a confirmed moment is objectively important.

## Architecture

The engine sits between signal extraction and the Decision Engine. It receives canonical events and emits structured consensus evidence; it does not render UI or own platform-specific ingestion.

## Signal vocabulary

| Signal | Meaning | Prototype source |
|---|---|---|
| `stamp_independence` | How many distinct participants reacted | Simulated viewer stamps |
| `reaction_alignment` | Whether reactions point to the same moment window | Event timestamps |
| `momentum` | Rate of new independent reactions | Event cadence |
| `diversity` | Breadth across participant cohorts or event types | Simulated metadata |
| `persistence` | Whether interest survives beyond one burst | Window history |
| `noise_penalty` | Spam, duplicates or overly concentrated activity | Event quality checks |

## Scoring model

The prototype should use a transparent weighted model. The exact weights are configuration, not UI magic numbers.

```text
hype_score = clamp(
  w_i * stamp_independence
  + w_a * reaction_alignment
  + w_m * momentum
  + w_d * diversity
  + w_p * persistence
  - w_n * noise_penalty,
  0, 100
)

consensus = independent_participants / eligible_participants

moment_confidence = f(consensus, signal_quality, temporal_coherence, sample_size)
```

The engine must retain component scores so the UI can say, for example, “12 independent viewers reacted within 8 seconds; momentum is rising; confidence is building.”

## Progressive confidence bands

| Band | Meaning | UI treatment |
|---|---|---|
| `insufficient` | Too little evidence | Quiet pulse; no recommendation |
| `emerging` | A possible moment is forming | Show as emerging; invite participation |
| `building` | Independent agreement is increasing | Show rising confidence and reason |
| `strong` | Agreement is broad and coherent | Promote to highlight candidate |
| `confirmed` | Thresholds and quality checks passed | Add to shared memories |

Confidence is a band, not a claim of truth. The engine should avoid false precision in the experience.

## Decision rules

1. A participant contributes at most once to independent agreement within a moment window.
2. Multiple events from one participant can increase signal quality or persistence but cannot multiply consensus.
3. A high event count with low independence is activity, not consensus.
4. A small but diverse and coherent reaction may be meaningful, but remains lower confidence until sample size grows.
5. A confirmed moment can cool without losing its archived status.
6. A recommendation must include at least one positive reason and may include a limiting factor.

## Candidate windowing

Moments are formed from events in a sliding time window. Adjacent windows may merge when they share strong temporal coherence; they must remain separate when a meaningful quiet gap or contradictory signal exists.

```mermaid
stateDiagram-v2
  [*] --> Observed
  Observed --> Emerging: first coherent signals
  Emerging --> Building: independent reactions grow
  Building --> Confirmed: consensus and quality pass
  Building --> Cooling: signal decays
  Confirmed --> Cooling: activity decays
  Cooling --> Archived: session ends or retention expires
  Cooling --> Building: new coherent reactions
```

## Explainability output

```json
{
  "decision": "highlight_candidate",
  "state": "building",
  "confidenceBand": "strong",
  "reasons": [
    "9 independent viewers reacted within the same 8-second window",
    "reaction momentum increased for three consecutive intervals"
  ],
  "limitations": [
    "sample size is still below the confirmed-memory threshold"
  ],
  "engineVersion": "prototype-1"
}
```

## Design rationale

The engine favours explainability and stable behaviour over sophisticated modelling. This makes a hackathon demo credible while leaving room for calibrated statistical or ML models later.

## Future extensions

- Calibrate weights against streamer review labels.
- Add cohort-aware anti-manipulation controls.
- Use model-assisted reason generation constrained by structured evidence.
- Support per-community configuration without changing the event contract.
