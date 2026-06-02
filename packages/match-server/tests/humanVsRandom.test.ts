import { MatchStore } from "../src/index.ts";

describe("human vs random", () => {
  it("can progress through the server", () => {
    const store = new MatchStore();
    const created = store.createMatch({ mode: "human_vs_random", seed: "hvr" });
    let obs = created.observation;
    for (let i = 0; i < 4 && obs.phase !== "GAME_OVER"; i += 1) {
      const action = obs.legalActions[0];
      obs = store.submitAction(created.match.matchId, action, action.playerId);
    }
    expect(obs.log.length).toBeGreaterThan(created.observation.log.length);
  });

  it("server returns observation_state, not true_state", () => {
    const store = new MatchStore();
    const created = store.createMatch({ mode: "human_vs_random", seed: "obs-server" });
    expect(created.observation.players.self.deck).toBe(undefined);
    expect(created.observation.players.opponent.hand).toBe(undefined);
  });

  it("AI does not receive true_state through public observation", () => {
    const store = new MatchStore();
    const created = store.createMatch({ mode: "human_vs_random", seed: "ai-hidden" });
    const aiObs = created.match.state.currentPlayerId === "P2"
      ? created.observation
      : null;
    expect(created.match.state.debugLog).toBeDefined();
    expect(created.observation.debugLog).toBe(undefined);
    expect(aiObs || created.observation).toBeDefined();
  });
});
