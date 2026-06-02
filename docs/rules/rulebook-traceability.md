# Rulebook Traceability

| Rule Area | MVP Handling | Main Files |
| --- | --- | --- |
| Setup, mulligan, prizes | Opening shuffle/draw/mulligan, Active and Bench choice phases, Prize placement, mulligan bonus prompt | `packages/sim-core/src/setup.ts`, `legalActions.ts`, `applyAction.ts` |
| First turn restrictions | First player cannot attack or Supporter; both players cannot evolve on their own first turn | `packages/sim-core/src/legalActions.ts` |
| Turn action limits | One manual Energy, one Supporter, one Retreat, one Stadium, unlimited legal Items | `packages/sim-core/src/legalActions.ts`, `applyAction.ts` |
| Attack sequence | Attack legality, fixed damage, KO resolution, checkup transition | `packages/sim-core/src/applyAction.ts`, `damage.ts`, `knockout.ts` |
| Damage pipeline | Ordered damage steps with weakness/resistance fields reserved | `packages/sim-core/src/damage.ts` |
| Retreat | Cost discard, Bench switch, status/effect clearing, Retreat counter | `packages/sim-core/src/legalActions.ts`, `applyAction.ts`, `card.ts` |
| Evolution | Basic to Stage 1, preserve stack/attachments/damage, clear status | `packages/sim-core/src/legalActions.ts`, `applyAction.ts` |
| Trainers | Draw Supporter, draw/search/switch/heal Items, Tool/Stadium placeholders | `packages/sim-core/src/effectResolution.ts`, `applyAction.ts` |
| Energy | Manual source tracked, attachment to any own in-play Pokémon | `packages/sim-core/src/card.ts`, `applyAction.ts` |
| Knockout and prizes | Unified KO resolver, discard all attached/evolution cards, award prizes, replacement prompt | `packages/sim-core/src/knockout.ts` |
| Terminal | Prize win, no Pokémon, deck-out, concede, simultaneous draw support | `packages/sim-core/src/terminal.ts` |
| Pokémon Checkup | Dedicated phase, poison/burn minimal damage, paralysis clear, KO hook | `packages/sim-core/src/pokemonCheck.ts` |
| Hidden information | True state separated from observation state; no opponent hand/deck/prize contents | `packages/sim-core/src/observation.ts` |
| Game log and replay | Public log with hashes; replay stores public observations and actions | `packages/sim-core/src/gameLog.ts`, `packages/match-server/src/replayStore.ts` |
