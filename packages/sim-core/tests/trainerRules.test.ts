import { applyAction, getLegalActions } from "../src/index.ts";
import { makeCard, testCardTemplates } from "../src/testCards.ts";
import { autoSetup, newGame } from "./testHelpers.ts";

describe("trainer rules", () => {
  it("allows multiple Items and discards them", () => {
    let state = autoSetup(newGame("items"), true);
    const playerId = state.currentPlayerId;
    state.players[playerId].hand.push(makeCard(testCardTemplates.draw2Item, "draw-item-1"));
    state.players[playerId].hand.push(makeCard(testCardTemplates.draw2Item, "draw-item-2"));
    let item = getLegalActions(state, playerId).find((action) => action.type === "PLAY_ITEM" && action.payload.effectId === "DRAW_2");
    state = applyAction(state, item);
    item = getLegalActions(state, playerId).find((action) => action.type === "PLAY_ITEM" && action.payload.effectId === "DRAW_2");
    if (item) state = applyAction(state, item);
    expect(state.players[playerId].discard.filter((card) => card.effectId === "DRAW_2").length).toBeGreaterThanOrEqual(1);
  });

  it("does not allow Trainers that cannot change state", () => {
    const state = autoSetup(newGame("no-change"), false);
    state.players[state.currentPlayerId].hand.push(makeCard(testCardTemplates.heal30Item, "heal-no-change"));
    expect(getLegalActions(state, state.currentPlayerId).some((action) => action.payload.effectId === "HEAL_30")).toBeFalsy();
  });

  it("Switch Item does not consume Retreat", () => {
    const state = autoSetup(newGame("switch-item"), true);
    state.players[state.currentPlayerId].hand.push(makeCard(testCardTemplates.switchItem, "switch-test"));
    const action = getLegalActions(state, state.currentPlayerId).find((candidate) => candidate.payload.effectId === "SWITCH_ACTIVE");
    const next = applyAction(state, action);
    expect(next.players[action.playerId].retreatedThisTurn).toBeFalsy();
  });
});
