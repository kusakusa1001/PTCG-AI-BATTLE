import { applyAction, getLegalActions } from "../src/index.ts";
import { autoSetup, newGame, takeAction } from "./testHelpers.ts";

describe("Pokémon Checkup", () => {
  it("enters BETWEEN_TURNS_CHECKUP after END_TURN", () => {
    const state = takeAction(autoSetup(newGame("checkup-enter"), true), "END_TURN");
    expect(state.phase).toBe("BETWEEN_TURNS_CHECKUP");
  });

  it("switches to the opponent turn after Checkup", () => {
    let state = autoSetup(newGame("checkup-switch"), true);
    const ending = state.currentPlayerId;
    state = takeAction(state, "END_TURN");
    state = takeAction(state, "END_TURN");
    expect(state.phase).toBe("MAIN");
    expect(state.currentPlayerId).not.toBe(ending);
  });

  it("status fields exist and poisoned damage can trigger KO", () => {
    let state = autoSetup(newGame("poison-ko"), false);
    const playerId = state.currentPlayerId;
    state.players[playerId].active.status.poisoned = true;
    state.players[playerId].active.damage = state.players[playerId].active.card.hp - 10;
    state = applyAction(state, getLegalActions(state, playerId).find((action) => action.type === "END_TURN"));
    state = applyAction(state, getLegalActions(state, playerId).find((action) => action.type === "END_TURN"));
    expect(state.phase).toBe("GAME_OVER");
  });
});
