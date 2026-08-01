# Audience Experience

## Purpose

Specify how viewers help the community remember a livestream without turning participation into a popularity contest.

## Goals

- Make deliberate moment marking immediate and understandable.
- Show collective confidence without exposing individual behaviour unnecessarily.
- Reward shared memory, not spam.

## Non-goals

- Publicly ranking viewers.
- Requiring constant interaction.
- Turning every reaction into a confirmed memory.

## Architecture

The companion renders engine-produced confidence and memory read models. A Moment Stamp creates a canonical `moment.stamp` intent/event; the client does not directly modify consensus, scores or memory state.

## Core interaction

The primary action is **Moment Stamp**: a viewer marks the current or selected stream timestamp as memorable. The control gives immediate local feedback, then reflects the community state as aggregation arrives.

## Viewer journey

```mermaid
flowchart LR
  A[Watching] --> B[Moment feels memorable]
  B --> C[Tap Moment Stamp]
  C --> D[Personal confirmation]
  D --> E[Community Hype Pulse updates]
  E --> F[Shared Memory confirmed or still building]
```

## Audience modules

### Live Hype Pulse

A compact, non-dominating indicator of current collective momentum. It should not oscillate for every raw event.

### Community Confidence

Uses plain-language bands such as “A few viewers noticed this”, “The community is aligning” and “Shared memory confirmed”.

### Memory Timeline

Shows confirmed memories first, followed by building candidates. Each item includes a stream timestamp and evidence summary.

### Shared Memories

An enduring session view containing confirmed moments, their reasons and optional streamer acknowledgement.

## Abuse and fairness principles

- One anonymous participant counts once per moment window.
- Repeated stamps are rate-limited and provide no extra consensus weight.
- Individual identities are not shown in the public experience.
- Confidence is reduced when participation is too concentrated or noisy.

## Design rationale

The audience should feel that a small action contributes to a collective memory, while the system remains honest about uncertainty and resistant to performative activity.

## Future extensions

- Personal memory bookmarks separate from community consensus.
- Reactions attached to confirmed moments.
- Accessible mobile companion and chat-integrated stamping.
