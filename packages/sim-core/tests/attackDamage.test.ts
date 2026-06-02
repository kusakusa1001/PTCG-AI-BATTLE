import { applyAction, calculateDamage, getLegalActions } from "../src/index.ts";
import { attachEnergyFromDeckToActive, autoSetup, newGame } from "./testHelpers.ts";

describe("attack and damage", () => {
  it("checks attack cost and applies attack damage", () => {
    let state = autoSetup(newGame("attack"), true);
    const playerId = state.currentPlayerId;
    state.players[playerId].firstTurnCompleted = true;
    expect(getLegalActions(state, playerId).some((action) => action.type === "ATTACK")).toBeFalsy();
    state = attachEnergyFromDeckToActive(state, playerId);
    const attack = getLegalActions(state, playerId).find((action) => action.type === "ATTACK");
    state = applyAction(state, attack);
    const defender = state.players[playerId === "P1" ? "P2" : "P1"].active;
    expect(defender.damage).toBeGreaterThan(0);
    expect(state.phase).toBe("BETWEEN_TURNS_CHECKUP");
  });

  it("exposes the formal damage calculation pipeline", () => {
    const state = autoSetup(newGame("damage-pipeline"), true);
    const attacker = state.players.P1.active;
    const defender = state.players.P2.active;
    defender.card.weakness = { type: attacker.card.type, multiplier: 2 };
    defender.card.resistance = { type: "NO_MATCH", amount: 30 };
    const result = calculateDamage(state, {
      attacker,
      defender,
      attack: { damage: 20, cost: [], damageModifiers: [{ type: "ADD", amount: 10 }] }
    });
    expect(result.steps.map((step) => step.step)).toContain("BASE_DAMAGE");
    expect(result.steps.map((step) => step.step)).toContain("WEAKNESS");
    expect(result.damage).toBe(60);
  });
});
