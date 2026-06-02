import { MatchStore } from "../src/index.ts";

describe("submit action validation", () => {
  it("submits a legal action", () => {
    const store = new MatchStore();
    const created = store.createMatch({ mode: "human_vs_random", seed: "submit" });
    const action = created.observation.legalActions[0];
    const obs = store.submitAction(created.match.matchId, action, action.playerId);
    expect(obs.log.length).toBeGreaterThan(created.observation.log.length);
  });

  it("rejects an illegal action", () => {
    const store = new MatchStore();
    const created = store.createMatch({ mode: "human_vs_random", seed: "reject" });
    expect(() => store.submitAction(created.match.matchId, { type: "ATTACK", playerId: "P1", payload: { attackIndex: 0 } }, "P1")).toThrow("Illegal");
  });

  it("validates prompt responses through server path", () => {
    const store = new MatchStore();
    const created = store.createMatch({ mode: "human_vs_random", seed: "prompt-reject" });
    expect(() => store.submitPrompt(created.match.matchId, "P1", "missing", { selectedInstanceIds: [] })).toThrow("No prompt");
  });
});
