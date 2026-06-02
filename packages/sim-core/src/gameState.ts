import { PHASES } from "./types.ts";

export function createEmptyGameState(seed, rngState, players, startingPlayerId) {
  return {
    seed,
    rngState,
    currentPlayerId: startingPlayerId,
    startingPlayerId,
    turnNumber: 0,
    phase: PHASES.SETUP,
    players,
    pendingPrompt: null,
    log: [],
    debugLog: [],
    winner: null,
    isDraw: false,
    winReason: null,
    effectQueue: [],
    stadium: null,
    setupState: {
      activeChoiceOrder: [],
      activeChoiceIndex: 0,
      benchChoiceOrder: [],
      benchChoiceIndex: 0,
      mulliganBonusOrder: [],
      mulliganBonusIndex: 0,
      replaceActiveQueue: [],
      afterReplacement: null,
      maxSetupMulligans: 20
    },
    stateHash: null
  };
}
