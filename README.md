# PTCG AI Platform MVP

This is a TypeScript monorepo for a simplified Pokémon TCG / PTCG training platform. The rules engine is the only judge; Human vs AI, AI vs AI, hidden information isolation, legal-action driven play, public game logs, and replay records are included in the MVP.

## PDF Rule Source

The rulebook PDF was copied to `docs/rulebook/PTCG_Advanced_Rules_Ver_3_1_0.pdf`. PDF text extraction succeeded for relevant sections, including attack flow, damage calculation, Retreat, Bench placement, Evolution, and Trainer overview. The implementation also follows the supplied txt rule brief.

## Current MVP Scope

Implemented:

- pnpm workspace structure
- deterministic RNG and shuffle
- 60-card deck validation
- setup, mulligan, Active/Bench choice, Prize placement
- legal actions and server-side action validation
- true state vs observation state
- public game log and replay
- RandomAgent and SimpleHeuristicAgent
- Human vs Random, Human vs Heuristic, AI vs AI modes
- simplified Supporter, Item, Energy, Retreat, Evolution, Attack, KO, Prize, terminal, and Pokémon Checkup rules

Reserved:

- Tool and Stadium state
- special Energy rules
- Ability/effect queue expansion
- richer status and card text handling

Unsupported:

- complete real card pool
- official art, UI, or trademarks
- complete special conditions
- complete Ability system
- complex simultaneous effects
- full Tool/Stadium effects
- tournament score-race rules
- complete text parser

## Install

```bash
pnpm install
```

The current machine did not expose `pnpm` in PATH during generation. The repository still includes pnpm workspace metadata and package scripts.

## Test

Standard:

```bash
pnpm test
```

Local fallback used in this environment:

```bash
node scripts/test-runner.mjs
```

## Build

```bash
pnpm build
```

Local fallback:

```bash
node scripts/build-check.mjs
```

## Run

### One-click Windows startup

Double-click `一键启动.cmd` in the project root. It starts the authoritative match server and opens `http://127.0.0.1:8787/` in your browser. The served page is a no-build MVP web UI, so it does not require Vite or pnpm.

Close the startup window to stop the server.

Server:

```bash
pnpm dev:server
```

Fallback:

```bash
node packages/match-server/src/server.ts
```

Web client:

```bash
pnpm --filter @ptcg/web-client dev
```

The web client expects the server at `http://127.0.0.1:8787`.

## Core Architecture

- `packages/sim-core`: authoritative rules engine, legal actions, prompts, observations, logs, deterministic RNG.
- `packages/agents`: Random and heuristic agents that consume only observation state.
- `packages/match-server`: in-memory authoritative HTTP server and replay store.
- `packages/web-client`: React UI for board, hand, legal actions, prompts, logs, and replay.

## true_state vs observation_state

`GameState` is the internal true state. AI and frontend only receive `ObservationState`. Observation hides opponent hand contents, deck contents/order, Prize contents, private prompts, and debug logs. During deck search, only the acting player sees valid searchable choices inside the prompt.

## legal_actions Principle

Clients do not construct game effects. They submit an action from `legalActions`; the server calls `applyAction`, which validates the action again inside sim-core.

## Setup / Mulligan / Prize Flow

The engine shuffles, draws opening hands, performs mulligan loops, records mulligan counts, asks players to choose Active and Bench in starting-player order, places six Prize cards, resolves mulligan bonus draw prompts, then starts the first turn.

## First Turn Restrictions

The starting player cannot attack or play Supporter on their first turn. Both players cannot evolve during their own first turn. Newly played and newly evolved Pokémon cannot evolve in the same turn.

## Damage Pipeline

Damage calculation is ordered as base damage, attack-text modifiers, attacker modifiers, weakness, resistance, defender modifiers, final damage, and damage counters. Weakness/resistance data fields are present even though test cards mostly omit them.

## Knockout / Prize / Terminal

KO resolution discards the Pokémon, evolution stack, attached Energy, Tool, and attached cards. The KOing side takes `prizeCardsOnKO` Prize cards. Terminal checks support all prizes taken, no Pokémon in play, deck-out at turn start, concede, and simultaneous draw.

## Pokémon Checkup

`BETWEEN_TURNS_CHECKUP` is a real phase. Poison and burn have minimal damage behavior; paralysis clears. The phase can trigger KO resolution before the next turn starts.

## Add Test Cards

Add templates in `packages/sim-core/src/testCards.ts`, then include them in a 60-card deck factory. Keep card names fictional.

## Add an Agent

Implement `chooseAction(observation, legalActions)` in `packages/agents/src`. Do not accept or inspect true `GameState`.

## Add Real Card Effects

Add effect IDs, legal-action gating, prompt handling if needed, and resolution code. Preserve source fields for from-hand/from-deck/from-discard events.

## Next Roadmap

- Replace fallback runner with full Vitest CI once pnpm dependencies are available.
- Expand tests for every listed rule edge case.
- Add complete Tool/Stadium behavior.
- Add richer special conditions and Ability timing.
- Add deck statistics and self-play data separation.
