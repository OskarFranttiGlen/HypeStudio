# Hype Studio

## Hype Tracker — Stream Companion Overlay

> Let the community do the remembering.

Hype Studio is a livestream companion that turns independent audience reactions into explainable, real-time memories. It does not optimise for raw activity; it identifies moments where the community collectively agrees that something mattered.

## Documentation map

| Document | Purpose |
|---|---|
| [Product specification](product-spec.md) | Product vision, users, journeys, scope and success criteria |
| [System architecture](architecture.md) | Components, data flow, boundaries and runtime assumptions |
| [Consensus engine](consensus-engine.md) | Signals, scoring, consensus, confidence and decisions |
| [Event model](event-model.md) | Canonical event vocabulary and event lifecycle |
| [Streamer experience](streamer-experience.md) | Overlay behaviour and real-time interaction model |
| [Audience experience](audience-experience.md) | Viewer participation and shared memory experience |
| [UI specification](ui-specification.md) | Information architecture, states, visual language and accessibility |
| [Roadmap and ADRs](roadmap.md) | Delivery slices, risks and architectural decisions |
| [Project Constitution](PROJECT_RULES.md) | 20 mandatory product and engineering rules |
| [Product Vision](PRODUCT_VISION.md) | Long-term product north star and value model |

## Diagram sources

- [Architecture](diagrams/architecture.mmd)
- [Event flow](diagrams/event_flow.mmd)
- [State machine](diagrams/state_machine.mmd)
- [User journey](diagrams/user_journey.mmd)

## Prompt sources

- [Codex system prompt](prompts/codex_system_prompt.md)
- [Implementation prompt](prompts/implementation_prompt.md)
- [Prototype prompt](prompts/prototype_prompt.md)

## Current status

This repository contains the product and architecture specification for the hackathon prototype. The current implementation target is a browser-only prototype using HTML, CSS and modern vanilla JavaScript with simulated events and no backend.

## Product boundary

The Streamer Experience and Audience Experience are presentation clients. They must not contain consensus or business rules. All decisions are represented by the Community Consensus Engine contract so that simulated inputs can later be replaced by live integrations without redesigning the product.

## Design principles

- Measure agreement, not activity.
- Preserve independent reactions before aggregating them.
- Make every recommendation explainable.
- Prefer progressive confidence over premature certainty.
- Keep real-time paths event-driven and replaceable.
- Design the demo as a credible foundation for production.

## Purpose

Provide the maintained entry point for Hype Studio’s product and architecture documentation.

## Goals

- Keep the product vision, terminology and technical boundaries discoverable.
- Give implementation work a single source of truth.

## Non-goals

- Serving as implementation documentation for code that does not yet exist.
- Replacing the detailed specifications linked above.

## Architecture

The canonical architecture is documented in [System Architecture](architecture.md): raw events flow through event fusion, signal extraction, consensus and decision layers before reaching either presentation client.

## Design rationale

The README stays short and navigational so contributors can find the authoritative document for each concern without duplicating rules.

## Future extensions

Add implementation guides, replay fixtures and operational runbooks as the project moves beyond the prototype.
