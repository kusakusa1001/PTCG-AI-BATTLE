import { applyAction, getLegalActions } from "../src/index.ts";
import { makeCard, testCardTemplates } from "../src/testCards.ts";
import { autoSetup, newGame, takeAction } from "./testHelpers.ts";

describe("supporter limit", () => {
  it("allows only one Supporter each turn", () => {
    let state = autoSetup(newGame("supporter", { startingPlayerId: "P2" }), true);
    state.players[state.currentPlayerId].firstTurnCompleted = true;
    state.players[state.currentPlayerId].hand.push(makeCard(testCardTemplates.draw3Supporter, "s1"));
    state.players[state.currentPlayerId].hand.push(makeCard(testCardTemplates.draw3Supporter, "s2"));
    const supporter = getLegalActions(state, state.currentPlayerId).find((action) => action.type === "PLAY_SUPPORTER");
    state = applyAction(state, supporter);
    expect(getLegalActions(state, supporter.playerId).some((action) => action.type === "PLAY_SUPPORTER")).toBeFalsy();
  });

  it("resets Supporter flag after turn passes", () => {
    let state = autoSetup(newGame("supporter-reset", { startingPlayerId: "P2" }), true);
    state = takeAction(state, "END_TURN");
    state = takeAction(state, "END_TURN");
    expect(state.players[state.currentPlayerId].supporterUsedThisTurn).toBeFalsy();
  });
});
