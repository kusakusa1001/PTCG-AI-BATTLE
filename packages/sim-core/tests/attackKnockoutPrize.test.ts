import { applyAction, getLegalActions, resolveKnockouts } from "../src/index.ts";
import { attachEnergyFromDeckToActive, autoSetup, newGame } from "./testHelpers.ts";

function readyAttackState(seed) {
  let state = attachEnergyFromDeckToActive(autoSetup(newGame(seed), true), "P1");
  state.players.P1.firstTurnCompleted = true;
  return state;
}

describe("knockout and prizes", () => {
  it("knocks out Pokémon, discards attached cards, and takes prizes", () => {
    let state = readyAttackState("ko-prize");
    const defender = state.players.P2.active;
    defender.damage = defender.card.hp - 10;
    defender.attachedEnergy.push({ cardId: "attached", instanceId: "attached", name: "Attached Energy", cardType: "ENERGY" });
    const beforePrizes = state.players.P1.prizes.length;
    const attack = getLegalActions(state, "P1").find((action) => action.type === "ATTACK");
    state = applyAction(state, attack);
    expect(state.players.P1.prizes.length).toBe(beforePrizes - 1);
    expect(state.players.P2.discard.some((card) => card.instanceId === "attached")).toBeTruthy();
  });

  it("honors prizeCardsOnKO", () => {
    let state = readyAttackState("multi-prize");
    state.players.P2.active.damage = state.players.P2.active.card.hp - 10;
    state.players.P2.active.card.prizeCardsOnKO = 2;
    const attack = getLegalActions(state, "P1").find((action) => action.type === "ATTACK");
    state = applyAction(state, attack);
    expect(state.players.P1.prizes.length).toBe(4);
  });

  it("wins when all Prize cards are taken", () => {
    let state = readyAttackState("last-prize");
    state.players.P1.prizes = state.players.P1.prizes.slice(0, 1);
    state.players.P2.active.damage = state.players.P2.active.card.hp - 10;
    const attack = getLegalActions(state, "P1").find((action) => action.type === "ATTACK");
    state = applyAction(state, attack);
    expect(state.winner).toBe("P1");
    expect(state.winReason).toBe("TOOK_ALL_PRIZES");
  });

  it("loses when no Pokémon remain in play", () => {
    const state = autoSetup(newGame("no-pokemon"), false);
    state.players.P2.active.damage = state.players.P2.active.card.hp;
    resolveKnockouts(state, "P1");
    expect(state.winner).toBe("P1");
    expect(state.winReason).toBe("OPPONENT_NO_POKEMON");
  });

  it("asks for a new Active after Active KO when Bench exists", () => {
    let state = readyAttackState("replace-active");
    state.players.P2.active.damage = state.players.P2.active.card.hp - 10;
    const attack = getLegalActions(state, "P1").find((action) => action.type === "ATTACK");
    state = applyAction(state, attack);
    expect(state.phase).toBe("REPLACE_ACTIVE_AFTER_KO");
    expect(state.pendingPrompt.promptType).toBe("CHOOSE_ACTIVE_FROM_BENCH");
  });
});
