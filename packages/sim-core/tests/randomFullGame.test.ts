import { RandomAgent, SimpleHeuristicAgent } from "../../agents/src/index.ts";
import { applyAction, getObservationState, simpleAggroDeck, simpleSetupDeck, createInitialGame } from "../src/index.ts";

function runAgents(seed, agentA, agentB, maxSteps) {
  let state = createInitialGame(simpleSetupDeck(`${seed}-A`), simpleAggroDeck(`${seed}-B`), seed, {
    playerTypes: { P1: "ai", P2: "ai" }
  });
  const agents = { P1: agentA, P2: agentB };
  for (let i = 0; i < maxSteps && state.phase !== "GAME_OVER"; i += 1) {
    const playerId = state.currentPlayerId;
    const obs = getObservationState(state, playerId);
    if (state.pendingPrompt && state.phase === "PROMPT_RESOLUTION") {
      state = applyAction(state, {
        type: "RESPOND_TO_PROMPT",
        playerId,
        payload: agents[playerId].choosePromptResponse(obs, obs.pendingPrompt)
      });
    } else {
      const action = agents[playerId].chooseAction(obs, obs.legalActions);
      state = applyAction(state, action);
    }
  }
  return state;
}

describe("full AI games", () => {
  it("Random vs Random can run at least 100 games without crashing", () => {
    let completed = 0;
    for (let i = 0; i < 100; i += 1) {
      const state = runAgents(`random-full-${i}`, new RandomAgent(`a-${i}`), new RandomAgent(`b-${i}`), 50);
      expect(state.log.length).toBeGreaterThan(1);
      completed += 1;
    }
    expect(completed).toBe(100);
  });

  it("Heuristic vs Heuristic can run at least 20 plies without crashing", () => {
    const state = runAgents("heuristic-full", new SimpleHeuristicAgent(), new SimpleHeuristicAgent(), 20);
    expect(state.log.length).toBeGreaterThan(10);
  });
});
