import { getLegalActions } from "../src/index.ts";
import { autoSetup, newGame } from "./testHelpers.ts";

describe("legal actions", () => {
  it("only returns actions for the current player", () => {
    const state = autoSetup(newGame("legal-current"), true);
    expect(getLegalActions(state, state.currentPlayerId).length).toBeGreaterThan(0);
    expect(getLegalActions(state, state.currentPlayerId === "P1" ? "P2" : "P1").length).toBe(0);
  });

  it("always includes END_TURN in MAIN", () => {
    const state = autoSetup(newGame("legal-end"), true);
    expect(getLegalActions(state, state.currentPlayerId).some((action) => action.type === "END_TURN")).toBeTruthy();
  });
});
