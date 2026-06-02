import { applyAction, getLegalActions } from "../src/index.ts";
import { attachEnergyFromDeckToActive, autoSetup, newGame } from "./testHelpers.ts";

describe("simultaneous knockout", () => {
  it("can produce a simultaneous draw condition", () => {
    let state = attachEnergyFromDeckToActive(autoSetup(newGame("simul"), false), "P1");
    state.players.P1.firstTurnCompleted = true;
    state.players.P1.active.card.attacks[0].damage = state.players.P2.active.card.hp;
    state.players.P1.active.card.attacks[0].selfDamage = state.players.P1.active.card.hp;
    const attack = getLegalActions(state, "P1").find((action) => action.type === "ATTACK");
    state = applyAction(state, attack);
    expect(state.isDraw).toBeTruthy();
    expect(state.winReason).toBe("SIMULTANEOUS_WIN_CONDITION");
  });
});
