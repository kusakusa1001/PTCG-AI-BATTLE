import { getLegalActions } from "../src/index.ts";
import { attachEnergyFromDeckToActive, autoSetup, newGame, putCardInHandFromDeck, takeAction } from "./testHelpers.ts";

describe("first turn restrictions", () => {
  it("prevents first player attack and Supporter on opening turn", () => {
    const state = attachEnergyFromDeckToActive(autoSetup(newGame("first", { startingPlayerId: "P1" }), true), "P1");
    putCardInHandFromDeck(state, "P1", (card) => card.effectId === "DRAW_3");
    const legal = getLegalActions(state, "P1");
    expect(legal.some((action) => action.type === "ATTACK")).toBeFalsy();
    expect(legal.some((action) => action.type === "PLAY_SUPPORTER")).toBeFalsy();
  });

  it("allows second player Supporter on their first turn", () => {
    let state = autoSetup(newGame("second-supporter", { startingPlayerId: "P1" }), true);
    state = takeAction(state, "END_TURN");
    state = takeAction(state, "END_TURN");
    putCardInHandFromDeck(state, "P2", (card) => card.effectId === "DRAW_3");
    expect(getLegalActions(state, "P2").some((action) => action.type === "PLAY_SUPPORTER")).toBeTruthy();
  });

  it("prevents both players from evolving on their own first turn", () => {
    let state = autoSetup(newGame("no-evolve-first", { startingPlayerId: "P2" }), true);
    putCardInHandFromDeck(state, state.currentPlayerId, (card) => card.pokemonStage === "STAGE1");
    expect(getLegalActions(state, state.currentPlayerId).some((action) => action.type === "EVOLVE_POKEMON")).toBeFalsy();
  });
});
