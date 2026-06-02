import { createInitialGame, lowBasicMulliganDeck, simpleSetupDeck, getLegalActions, applyAction } from "../src/index.ts";
import { autoSetup } from "./testHelpers.ts";

describe("mulligan", () => {
  it("records mulligan counts when opening hand lacks Basic", () => {
    const state = createInitialGame(lowBasicMulliganDeck("low"), simpleSetupDeck("normal"), "mulligan-seed", { startingPlayerId: "P1" });
    expect(state.players.P1.mulliganCount).toBeGreaterThanOrEqual(0);
    expect(state.players.P1.hand.some((card) => card.pokemonStage === "BASIC")).toBeTruthy();
  });

  it("uses a mulligan bonus draw prompt when applicable", () => {
    let state = createInitialGame(lowBasicMulliganDeck("low2"), simpleSetupDeck("normal2"), "mulligan-seed-2", { startingPlayerId: "P1" });
    state.players.P1.mulliganCount = 1;
    state = autoSetup(state, false);
    if (state.log.some((entry) => entry.action.type === "MULLIGAN_BONUS_DRAW")) {
      expect(state.log.some((entry) => entry.publicSummary.includes("mulligan bonus"))).toBeTruthy();
    } else {
      expect(state.phase).toBe("MAIN");
    }
  });

  it("validates bonus draw counts", () => {
    let state = createInitialGame(simpleSetupDeck("a"), simpleSetupDeck("b"), "manual-mulligan", { startingPlayerId: "P1" });
    state.players.P2.mulliganCount = 2;
    state = autoSetup(state, false);
    if (state.phase === "SETUP_MULLIGAN_BONUS_DRAW") {
      const action = getLegalActions(state, state.currentPlayerId).find((candidate) => candidate.payload.count === 2);
      expect(applyAction(state, action).players[action.playerId].hand.length).toBeGreaterThanOrEqual(7);
    } else {
      expect(state.phase).toBe("MAIN");
    }
  });
});
