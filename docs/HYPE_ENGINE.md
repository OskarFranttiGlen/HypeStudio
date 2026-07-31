# Hype Metric Engine

## Goal

Produce a single scalar `hype_score` per stream session, updated in real time, that drives the 4-state pet overlay and the post-stream clip-ability timeline.

## Why Not Raw Velocity?

Raw messages-per-second is gameable and noisy. A raid of 500 new viewers spamming "hi" should not trigger `feral`. A single mod reacting to a clutch play carries more signal than 50 lurkers.

## Weighted Score Formula

For each message `m` in the rolling window `W` (default 30s):

```
weight(m) = role_weight(author) × tenure_mult(author) × sub_boost(author) × recency_mult(m)
```

```
hype_score(session) = Σ weight(m) for m in W
```

### Role Weights (baseline, tunable per session)

| Role            | base_weight |
| --------------- | ----------- |
| Broadcaster     | 5.0         |
| Moderator       | 3.0         |
| VIP             | 2.0         |
| Subscriber T2+  | 1.5         |
| Subscriber T1   | 1.2         |
| Verified        | 1.1         |
| Viewer          | 1.0         |
| Anonymous / new | 0.5         |

### Tenure Multiplier

```
tenure_mult = 1 + log10(1 + days_since_account_creation / 30) × 0.3
```

Caps at 2.0. Rewards long-time community members.

### Subscriber Boost

| Tier    | boost |
| ------- | ----- |
| T1      | 1.1   |
| T2      | 1.25  |
| T3      | 1.5   |
| Founder | 1.75  |

### Recency Multiplier

Linear decay across the window — newest message = 1.0, oldest in window = 0.2.

```
recency_mult(m) = 0.2 + 0.8 × (1 - (age_seconds / window_seconds))
```

## State Thresholds

Adaptive per session, initialized from a 24h rolling baseline of the channel.

| State    | Condition       |
| -------- | --------------- |
| `idle`   | score < T1      |
| `active` | T1 ≤ score < T2 |
| `hyped`  | T2 ≤ score < T3 |
| `feral`  | score ≥ T3      |

Default cold-start (tuned later from observed data):

- T1 = 15
- T2 = 60
- T3 = 180

Adaptive update: every 5 minutes, recompute thresholds as percentiles of the session's score distribution:

- T1 = P40
- T2 = P80
- T3 = P97

## Spike Detection

A **spike** is a transition `active → hyped` or `→ feral` sustained ≥ 5s. Spikes trigger the sentiment pipeline.

## Clip-ability Score (post-stream)

Per-minute aggregate:

```
clip_score(minute) = max(hype_score in minute) × spike_count_in_minute × sentiment_magnitude
```

Top-N minutes (default 10) surfaced in the dashboard as clip suggestions, each linked to the KICK VOD timestamp.

## Tuning Knobs

All weights and thresholds live in `supabase/migrations/0002_hype_config.sql` as a `hype_config` table keyed by `session_id` (with sensible defaults in a `default` row). Editable from dashboard settings later.

## Demoing the Engine (no live Kick API)

The admin **Simulate chat (real engine)** card at `/admin` exercises this exact scoring pipeline with mock data:

- `src/lib/server/admin-mock-chat.ts` generates batches of mock `KickChatMessageEvent`s with role-weighted sender mixes (viewer / subscriber / moderator / founder) tuned so each scenario (`calm` / `active` / `hyped` / `feral`) reliably crosses its threshold (T1=15, T2=60, T3=180).
- `POST /api/admin/simulate-chat` clears any direct-simulate hold pin, bulk-inserts the mock senders + messages, and runs the real `recomputeSessionHype` — so the overlay climbs live via Realtime as waves accumulate in the 30s window.

This is the recommended hackathon-demo path: it shows the weighted engine end-to-end without depending on live Kick webhooks.
