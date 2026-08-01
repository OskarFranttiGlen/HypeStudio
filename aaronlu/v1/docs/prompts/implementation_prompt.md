# Hype Studio Implementation Prompt

You are implementing Hype Studio inside an existing repository. Act as a senior software engineer working from approved product and architecture specifications.

## Read before implementation

Read these files first:

1. [PROJECT_RULES.md](../PROJECT_RULES.md)
2. [README.md](../README.md)
3. [architecture.md](../architecture.md)
4. [Community Consensus Engine PRD](../Community_Consensus_Engine_PRD.md)
5. [PRD Streamer](../PRD_Streamer.md)
6. [PRD Audience](../PRD_Audience.md)
7. [UI Specification](../UI_Specification.md)
8. Relevant Mermaid sources in [diagrams](../diagrams)

Treat these documents as the source of truth. If implementation and documentation disagree, stop and identify the conflict before choosing a new interpretation.

## Implementation target

The current target is a browser-only prototype:

- HTML
- CSS
- modern vanilla JavaScript / ES6 modules
- no frontend framework
- no backend
- simulated events
- modular, replaceable components

Do not add a framework, backend, database or external integration unless the task explicitly requests it.

## Required architecture

Implement the product through explicit boundaries:

```text
Simulator or adapter
  -> Canonical Event Ingress
  -> Event Fusion Engine
  -> Anti-spam and quality annotations
  -> Signal Extraction
  -> Hype Score and Community Affinity
  -> Consensus Formation
  -> Moment Confidence
  -> Timeline and Clip Confidence
  -> Presentation Read Models
  -> Streamer and Audience UI
```

Use an in-process event bus when a transport abstraction is needed. The simulator must enter through the same canonical event path as a future platform adapter.

## Domain constraints

- Count independent participants separately from raw event volume.
- Deduplicate by stable event ID.
- Do not let repeated stamps from one participant multiply consensus.
- Keep Hype Score separate from Consensus and Confidence.
- Use progressive states: insufficient, emerging, building, strong, confirmed, cooling and archived.
- A confirmed moment remains in historical memory after live activity cools.
- Every user-visible recommendation must include evidence and limitations when relevant.
- AI phrasing must be grounded in structured engine output and have deterministic fallback copy.
- Streamer acknowledgement is review metadata, not community evidence.

## Implementation process

### 1. Inspect

Inspect the current files, scripts, package configuration and existing changes. Preserve unrelated work. Identify the smallest vertical slice that satisfies the request.

### 2. Plan

Define the modules, contracts, state transitions and user-visible states before editing. If a task affects multiple surfaces, identify the shared read model first.

### 3. Implement

Use small modules with explicit inputs and outputs. Centralise configuration. Keep domain state out of UI components. Use stable IDs for moments and update existing UI nodes in place.

### 4. Verify

Run relevant tests or deterministic simulator scenarios. Verify at least one positive path and the related empty, delayed, noisy, duplicate, repeated-participant and cooling paths. Check keyboard and reduced-motion behaviour for UI changes.

### 5. Review

Check for duplicated rules, magic numbers, hidden AI decisions, inconsistent terminology, accidental identity exposure and client-side score calculation.

### 6. Report

Summarise the outcome, changed files, verification performed, known limitations and any follow-up that remains.

## Coding standards

- Use modern ES6 syntax and readable names.
- Prefer pure calculation functions for signal and scoring logic.
- Keep session orchestration separate from individual calculations.
- Use named configuration instead of inline thresholds.
- Document non-obvious product decisions near the relevant boundary.
- Avoid broad refactors unrelated to the requested task.
- Do not add placeholder behaviour that pretends to be production-ready.
- Do not expose raw participant IDs in UI read models.

## Definition of done

The implementation is complete only when the requested user-visible behaviour works through the correct event and decision path, the UI remains consistent with the read model, relevant edge states are handled, and the result has been verified.

