import { createInitialGame, getLegalActions, noBasicInvalidDeck, simpleAggroDeck, simpleSetupDeck, shuffleWithSeed, createRngState } from "../src/index.ts";
import { autoSetup, newGame, takeAction } from "./testHelpers.ts";

describe("setup", () => {
  it("validates 60-card decks", () => {
    expect(() => createInitialGame(simpleSetupDeck(), simpleAggroDeck().slice(0, 59), "bad")).toThrow("60");
  });

  it("shuffles deterministically and draws opening hands", () => {
    const deck = simpleSetupDeck("det");
    const a = shuffleWithSeed(deck, createRngState("same"));
    const b = shuffleWithSeed(deck, createRngState("same"));
    expect(a.cards.map((card) => card.instanceId)).toEqual(b.cards.map((card) => card.instanceId));
    const state = newGame("opening");
    expect(state.players.P1.hand.length).toBe(7);
    expect(state.players.P2.hand.length).toBe(7);
  });

  it("starts with Active choice when both players have Basic Pokémon", () => {
    const state = newGame("basic-start");
    expect(state.phase).toBe("SETUP_CHOOSE_ACTIVE");
    expect(getLegalActions(state, state.currentPlayerId).some((action) => action.type === "CHOOSE_ACTIVE")).toBeTruthy();
  });

  it("places 6 prizes and reaches MAIN after setup", () => {
    const state = autoSetup(newGame("prizes"), true);
    expect(state.phase).toBe("MAIN");
    expect(state.players.P1.prizes.length).toBe(6);
    expect(state.players.P2.prizes.length).toBe(6);
    expect(state.players.P1.active.card.name).toBeDefined();
  });

  it("rejects decks that cannot produce a Basic Pokémon", () => {
    expect(() => createInitialGame(noBasicInvalidDeck(), simpleAggroDeck(), "no-basic")).toThrow("Basic");
  });

  it("allows setup Bench selection through legal actions", () => {
    let state = newGame("bench");
    state = takeAction(state, "CHOOSE_ACTIVE");
    state = takeAction(state, "CHOOSE_ACTIVE");
    const legal = getLegalActions(state, state.currentPlayerId);
    expect(legal.some((action) => action.type === "PLAY_BASIC_TO_BENCH")).toBeTruthy();
  });
});
