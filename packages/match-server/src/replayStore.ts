import { getObservationState, hashState } from "../../sim-core/src/index.ts";

export function createReplay(match) {
  return {
    matchId: match.matchId,
    seed: match.seed,
    deckAId: match.deckAId,
    deckBId: match.deckBId,
    playerTypes: match.playerTypes,
    publicObservationsByStep: [],
    actions: [],
    publicLogs: [],
    winner: null,
    isDraw: false,
    winReason: null,
    finalStateHash: null
  };
}

export function recordReplayStep(match, action) {
  const state = match.state;
  match.replay.actions.push(action);
  match.replay.publicLogs = state.log;
  match.replay.publicObservationsByStep.push({
    step: match.replay.actions.length,
    P1: getObservationState(state, "P1"),
    P2: getObservationState(state, "P2")
  });
  match.replay.winner = state.winner;
  match.replay.isDraw = state.isDraw;
  match.replay.winReason = state.winReason;
  match.replay.finalStateHash = hashState(state);
}
