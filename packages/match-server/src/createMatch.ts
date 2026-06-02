import { RandomAgent, SimpleHeuristicAgent } from "../../agents/src/index.ts";
import { createInitialGame, getObservationState, simpleAggroDeck, simpleSetupDeck } from "../../sim-core/src/index.ts";
import { createReplay, recordReplayStep } from "./replayStore.ts";
import { runAiMove } from "./runAiMove.ts";

let matchCounter = 1;

function modeToPlayers(mode) {
  if (mode === "ai_vs_ai_random" || mode === "ai_vs_ai_heuristic") return { P1: "ai", P2: "ai" };
  return { P1: "human", P2: "ai" };
}

function modeToAgentKind(mode, playerId) {
  if (mode === "human_vs_heuristic" || mode === "ai_vs_ai_heuristic") return "heuristic";
  return "random";
}

function makeAgents(mode, seed, playerTypes) {
  const agents = {};
  for (const playerId of ["P1", "P2"]) {
    if (playerTypes[playerId] === "ai") {
      agents[playerId] = modeToAgentKind(mode, playerId) === "heuristic"
        ? new SimpleHeuristicAgent()
        : new RandomAgent(`${seed}-${playerId}`);
    }
  }
  return agents;
}

export function createMatch(options = {}) {
  const mode = options.mode || "human_vs_random";
  const seed = options.seed || `match-${matchCounter}`;
  const matchId = `match-${matchCounter}`;
  matchCounter += 1;
  const playerTypes = modeToPlayers(mode);
  const deckA = simpleSetupDeck(`${matchId}-A`);
  const deckB = simpleAggroDeck(`${matchId}-B`);
  const state = createInitialGame(deckA, deckB, seed, {
    startingPlayerId: options.startingPlayerId || "P1",
    playerTypes
  });
  const match = {
    matchId,
    mode,
    seed,
    deckAId: "simpleSetupDeck",
    deckBId: "simpleAggroDeck",
    playerTypes,
    agents: makeAgents(mode, seed, playerTypes),
    state,
    replay: null
  };
  match.replay = createReplay(match);
  recordReplayStep(match, { type: "CREATE_MATCH", playerId: "SYSTEM", payload: { mode, seed } });
  runAiMove(match);
  return {
    match,
    observation: getObservationState(match.state, "P1")
  };
}
