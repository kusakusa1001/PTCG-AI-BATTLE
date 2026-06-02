import { PHASES, WIN_REASONS, allPokemon, opponentOf } from "./types.ts";

export function isTerminal(state) {
  return state.phase === PHASES.GAME_OVER || Boolean(state.winner) || state.isDraw;
}

function hasPokemonInPlay(player) {
  return allPokemon(player).length > 0;
}

export function checkTerminal(state) {
  const wins = [];
  for (const playerId of ["P1", "P2"]) {
    const player = state.players[playerId];
    const opponent = state.players[opponentOf(playerId)];
    if (player.prizes.length === 0) wins.push({ winner: playerId, reason: WIN_REASONS.TOOK_ALL_PRIZES });
    if (!hasPokemonInPlay(opponent)) wins.push({ winner: playerId, reason: WIN_REASONS.OPPONENT_NO_POKEMON });
  }

  const uniqueWinners = [...new Set(wins.map((win) => win.winner))];
  if (uniqueWinners.length > 1) {
    state.winner = null;
    state.isDraw = true;
    state.winReason = WIN_REASONS.SIMULTANEOUS_WIN_CONDITION;
    state.phase = PHASES.GAME_OVER;
  } else if (uniqueWinners.length === 1) {
    state.winner = uniqueWinners[0];
    state.isDraw = false;
    state.winReason = wins.find((win) => win.winner === uniqueWinners[0]).reason;
    state.phase = PHASES.GAME_OVER;
  }
  return state;
}

export function concede(state, playerId) {
  state.winner = opponentOf(playerId);
  state.isDraw = false;
  state.winReason = WIN_REASONS.CONCEDE;
  state.phase = PHASES.GAME_OVER;
  return state;
}
