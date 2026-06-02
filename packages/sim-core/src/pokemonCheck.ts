import { PHASES, opponentOf } from "./types.ts";
import { resolveKnockouts } from "./knockout.ts";
import { startTurn } from "./setup.ts";

export function runPokemonCheckup(state) {
  const nextPlayerId = state.setupState.afterReplacement?.nextPlayerId || opponentOf(state.currentPlayerId);
  state.phase = PHASES.BETWEEN_TURNS_CHECKUP;
  for (const playerId of ["P1", "P2"]) {
    const player = state.players[playerId];
    for (const pokemon of [player.active, ...player.bench].filter(Boolean)) {
      if (pokemon.status.poisoned) pokemon.damage += 10;
      if (pokemon.status.burned) pokemon.damage += 20;
      pokemon.status.paralyzed = false;
    }
  }
  state.setupState.afterReplacement = { phase: PHASES.TURN_START, nextPlayerId };
  resolveKnockouts(state, null);
  if (state.phase !== PHASES.REPLACE_ACTIVE_AFTER_KO && state.phase !== PHASES.GAME_OVER) {
    startTurn(state, nextPlayerId);
  }
  return state;
}
