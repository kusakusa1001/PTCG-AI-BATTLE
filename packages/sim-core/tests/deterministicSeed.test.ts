import { applyAction, getLegalActions, hashState } from "../src/index.ts";
import { autoSetup, newGame } from "./testHelpers.ts";

function runShort(seed) {
  let state = autoSetup(newGame(seed), true);
  for (let i = 0; i < 8 && state.phase !== "GAME_OVER"; i += 1) {
    const legal = getLegalActions(state, state.currentPlayerId);
    const end = legal.find((action) => action.type === "END_TURN") || legal[0];
    state = applyAction(state, end);
  }
  return state;
}

describe("deterministic seeds", () => {
  it("same seed gives same game log", () => {
    const a = runShort("same-log");
    const b = runShort("same-log");
    expect(a.log.map((entry) => entry.publicSummary)).toEqual(b.log.map((entry) => entry.publicSummary));
  });

  it("same seed gives same final state hash", () => {
    expect(hashState(runShort("same-hash"))).toBe(hashState(runShort("same-hash")));
  });
});
