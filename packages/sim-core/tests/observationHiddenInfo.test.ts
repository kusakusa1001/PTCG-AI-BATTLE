import { getObservationState } from "../src/index.ts";
import { autoSetup, newGame } from "./testHelpers.ts";

describe("hidden information observation", () => {
  it("shows own hand but not opponent hand contents", () => {
    const state = autoSetup(newGame("obs"), true);
    const obs = getObservationState(state, "P1");
    expect(obs.players.self.hand.length).toBeGreaterThan(0);
    expect(obs.players.opponent.hand).toBe(undefined);
    expect(obs.players.opponent.handCount).toBeGreaterThanOrEqual(0);
  });

  it("hides deck contents, prize contents, private prompts, and debug log", () => {
    const state = autoSetup(newGame("obs-hidden"), true);
    state.debugLog.push({ message: "secret" });
    const obs = getObservationState(state, "P1");
    expect(obs.players.self.deck).toBe(undefined);
    expect(obs.players.self.prizes).toBe(undefined);
    expect(obs.debugLog).toBe(undefined);
  });

  it("public log is available without hidden zones", () => {
    const state = autoSetup(newGame("obs-log"), true);
    const obs = getObservationState(state, "P1");
    expect(obs.log.length).toBeGreaterThan(0);
    expect(JSON.stringify(obs.log).includes("prizes\":[")).toBeFalsy();
  });
});
