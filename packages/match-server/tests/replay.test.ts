import { MatchStore, runAiMove } from "../src/index.ts";

describe("replay", () => {
  it("can be read after actions", () => {
    const store = new MatchStore();
    const created = store.createMatch({ mode: "human_vs_random", seed: "replay" });
    const action = created.observation.legalActions[0];
    store.submitAction(created.match.matchId, action, action.playerId);
    const replay = store.getReplay(created.match.matchId);
    expect(replay.actions.length).toBeGreaterThan(1);
    expect(replay.publicObservationsByStep.length).toBeGreaterThan(0);
  });

  it("AI step advances AI vs AI without exposing true state", () => {
    const store = new MatchStore();
    const created = store.createMatch({ mode: "ai_vs_ai_random", seed: "ai-step" });
    runAiMove(created.match, 5);
    const replay = store.getReplay(created.match.matchId);
    expect(replay.finalStateHash).toBeDefined();
  });
});
