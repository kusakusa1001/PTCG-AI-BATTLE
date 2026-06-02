import { MatchStore } from "../src/index.ts";

describe("match creation", () => {
  it("creates a match and returns an observation", () => {
    const store = new MatchStore();
    const created = store.createMatch({ mode: "human_vs_random", seed: "create" });
    expect(created.match.matchId).toBeDefined();
    expect(created.observation.legalActions.length).toBeGreaterThan(0);
  });

  it("lists created matches", () => {
    const store = new MatchStore();
    store.createMatch({ mode: "human_vs_random", seed: "list" });
    expect(store.listMatches().length).toBe(1);
  });
});
