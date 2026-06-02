import { RandomAgent } from "../src/index.ts";
import { applyAction, createInitialGame, getLegalActions, getObservationState, simpleAggroDeck, simpleSetupDeck } from "../../sim-core/src/index.ts";

describe("RandomAgent", () => {
  it("chooses only from legal actions", () => {
    const state = createInitialGame(simpleSetupDeck("ra"), simpleAggroDeck("rb"), "random-agent-test", {
      playerTypes: { P1: "ai", P2: "ai" }
    });
    const obs = getObservationState(state, state.currentPlayerId);
    const legal = getLegalActions(state, state.currentPlayerId);
    const action = new RandomAgent("ra-seed").chooseAction(obs, legal);
    expect(legal).toContain(action);
  });

  it("can advance a state with a legal random action", () => {
    let state = createInitialGame(simpleSetupDeck("ra2"), simpleAggroDeck("rb2"), "random-agent-advance", {
      playerTypes: { P1: "ai", P2: "ai" }
    });
    const obs = getObservationState(state, state.currentPlayerId);
    const action = new RandomAgent("advance").chooseAction(obs, obs.legalActions);
    state = applyAction(state, action);
    expect(state.log.length).toBeGreaterThan(1);
  });
});
