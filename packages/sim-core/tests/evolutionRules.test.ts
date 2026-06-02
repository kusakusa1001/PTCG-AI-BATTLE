import { applyAction, getLegalActions } from "../src/index.ts";
import { makeCard, testCardTemplates } from "../src/testCards.ts";
import { autoSetup, newGame, putCardInHandFromDeck, takeAction } from "./testHelpers.ts";

describe("evolution rules", () => {
  it("preserves damage and Energy when evolving", () => {
    let state = autoSetup(newGame("evolve", { startingPlayerId: "P2" }), true);
    state = takeAction(state, "END_TURN");
    state = takeAction(state, "END_TURN");
    const playerId = state.currentPlayerId;
    state.players[playerId].firstTurnCompleted = true;
    state.players[playerId].active.card.name = "Test Basic 60HP";
    state.players[playerId].active.turnEnteredPlay = 0;
    state.players[playerId].active.damage = 20;
    state.players[playerId].active.attachedEnergy.push({ cardId: "e", instanceId: "e1", name: "Energy", cardType: "ENERGY" });
    state.players[playerId].hand.push(makeCard(testCardTemplates.stage1, "evolve-test"));
    const evolve = getLegalActions(state, playerId).find((action) => action.type === "EVOLVE_POKEMON");
    state = applyAction(state, evolve);
    expect(state.players[playerId].active.damage).toBe(20);
    expect(state.players[playerId].active.attachedEnergy.length).toBe(1);
    expect(state.players[playerId].active.evolutionStack.length).toBe(2);
  });

  it("prevents newly evolved Pokémon from evolving again that turn", () => {
    let state = autoSetup(newGame("evolve-once", { startingPlayerId: "P2" }), true);
    state = takeAction(state, "END_TURN");
    state = takeAction(state, "END_TURN");
    const playerId = state.currentPlayerId;
    state.players[playerId].active.card.name = "Test Basic 60HP";
    state.players[playerId].active.turnEnteredPlay = 0;
    state.players[playerId].active.turnEvolved = state.turnNumber;
    putCardInHandFromDeck(state, playerId, (card) => card.pokemonStage === "STAGE1");
    expect(getLegalActions(state, playerId).some((action) => action.type === "EVOLVE_POKEMON")).toBeFalsy();
  });
});
