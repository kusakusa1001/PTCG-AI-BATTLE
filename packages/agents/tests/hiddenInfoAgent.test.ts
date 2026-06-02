import { SimpleHeuristicAgent } from "../src/index.ts";
import { createInitialGame, getObservationState, simpleAggroDeck, simpleSetupDeck } from "../../sim-core/src/index.ts";

describe("agent hidden information", () => {
  it("agent input does not contain true-state hidden zones", () => {
    const state = createInitialGame(simpleSetupDeck("ha"), simpleAggroDeck("hb"), "hidden-agent", {
      playerTypes: { P1: "ai", P2: "ai" }
    });
    const obs = getObservationState(state, "P1");
    expect(obs.players.opponent.hand).toBe(undefined);
    expect(obs.players.opponent.deck).toBe(undefined);
    expect(obs.players.self.deck).toBe(undefined);
    expect(obs.players.self.prizes).toBe(undefined);
  });

  it("heuristic agent works from observation and legal actions", () => {
    const state = createInitialGame(simpleSetupDeck("ha2"), simpleAggroDeck("hb2"), "hidden-agent-2", {
      playerTypes: { P1: "ai", P2: "ai" }
    });
    const obs = getObservationState(state, state.currentPlayerId);
    const action = new SimpleHeuristicAgent().chooseAction(obs, obs.legalActions);
    expect(obs.legalActions).toContain(action);
  });
});
