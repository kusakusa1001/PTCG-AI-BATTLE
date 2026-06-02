import { applyAction, getLegalActions, getObservationState } from "../src/index.ts";
import { makeCard, testCardTemplates } from "../src/testCards.ts";
import { autoSetup, newGame } from "./testHelpers.ts";

describe("deck search and shuffle", () => {
  it("shows SEARCH_DECK prompt only to the acting player", () => {
    let state = autoSetup(newGame("search"), true);
    const playerId = state.currentPlayerId;
    state.players[playerId].hand.push(makeCard(testCardTemplates.searchBasicToHandItem, "search-item"));
    const action = getLegalActions(state, playerId).find((candidate) => candidate.payload.effectId === "SEARCH_BASIC_TO_HAND");
    state = applyAction(state, action);
    expect(getObservationState(state, playerId).pendingPrompt.promptType).toBe("SEARCH_DECK");
    expect(getObservationState(state, playerId === "P1" ? "P2" : "P1").pendingPrompt).toBe(null);
  });

  it("resolves search and shuffles deterministically", () => {
    let a = autoSetup(newGame("search-deterministic"), true);
    let b = autoSetup(newGame("search-deterministic"), true);
    for (const state of [a, b]) {
      const playerId = state.currentPlayerId;
      state.players[playerId].hand.push(makeCard(testCardTemplates.searchBasicToHandItem, `search-${playerId}`));
      const action = getLegalActions(state, playerId).find((candidate) => candidate.payload.effectId === "SEARCH_BASIC_TO_HAND");
      const prompted = applyAction(state, action);
      const choice = prompted.pendingPrompt.validChoices[0].instanceId;
      const resolved = applyAction(prompted, {
        type: "RESPOND_TO_PROMPT",
        playerId,
        payload: { promptId: prompted.pendingPrompt.promptId, selectedInstanceIds: [choice] }
      });
      if (state === a) a = resolved;
      else b = resolved;
    }
    expect(a.players[a.currentPlayerId].deck.map((card) => card.instanceId)).toEqual(b.players[b.currentPlayerId].deck.map((card) => card.instanceId));
  });

  it("public log does not reveal full deck contents", () => {
    let state = autoSetup(newGame("search-log"), true);
    const playerId = state.currentPlayerId;
    state.players[playerId].hand.push(makeCard(testCardTemplates.searchBasicToBenchItem, "search-bench"));
    const action = getLegalActions(state, playerId).find((candidate) => candidate.payload.effectId === "SEARCH_BASIC_TO_BENCH");
    state = applyAction(state, action);
    const logText = JSON.stringify(state.log);
    expect(logText.includes("validChoices")).toBeFalsy();
  });
});
