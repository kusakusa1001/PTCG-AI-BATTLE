import { applyAction, getLegalActions } from "../src/index.ts";
import { autoSetup, newGame, putCardInHandFromDeck } from "./testHelpers.ts";

describe("energy attachment", () => {
  it("allows one manual Energy attachment per turn", () => {
    let state = autoSetup(newGame("energy"), true);
    putCardInHandFromDeck(state, state.currentPlayerId, (card) => card.cardType === "ENERGY");
    const first = getLegalActions(state, state.currentPlayerId).find((action) => action.type === "ATTACH_ENERGY");
    state = applyAction(state, first);
    expect(state.players[first.playerId].energyAttachedThisTurn).toBeTruthy();
    expect(getLegalActions(state, first.playerId).some((action) => action.type === "ATTACH_ENERGY")).toBeFalsy();
  });

  it("effect attachment can be represented without consuming manual attachment", () => {
    let state = autoSetup(newGame("effect-energy"), true);
    const player = state.players[state.currentPlayerId];
    const energy = player.deck.find((card) => card.cardType === "ENERGY");
    player.active.attachedEnergy.push({ ...energy, instanceId: "effect-energy" });
    expect(player.energyAttachedThisTurn).toBeFalsy();
  });
});
