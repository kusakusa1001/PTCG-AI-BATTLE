import { applyAction, getLegalActions } from "../src/index.ts";
import { attachEnergyFromDeckToActive, autoSetup, newGame } from "./testHelpers.ts";

describe("retreat rules", () => {
  it("requires Bench and Energy", () => {
    let state = autoSetup(newGame("retreat-no-bench"), false);
    expect(getLegalActions(state, state.currentPlayerId).some((action) => action.type === "RETREAT")).toBeFalsy();
    state = autoSetup(newGame("retreat-energy"), true);
    expect(getLegalActions(state, state.currentPlayerId).some((action) => action.type === "RETREAT")).toBeFalsy();
  });

  it("discards Energy and switches Active", () => {
    let state = attachEnergyFromDeckToActive(autoSetup(newGame("retreat-ok"), true), "P1");
    const playerId = state.currentPlayerId;
    const oldActiveId = state.players[playerId].active.instanceId;
    const retreat = getLegalActions(state, playerId).find((action) => action.type === "RETREAT");
    state = applyAction(state, retreat);
    expect(state.players[playerId].discard.some((card) => card.cardType === "ENERGY")).toBeTruthy();
    expect(state.players[playerId].active.instanceId).not.toBe(oldActiveId);
    expect(getLegalActions(state, playerId).some((action) => action.type === "RETREAT")).toBeFalsy();
  });
});
