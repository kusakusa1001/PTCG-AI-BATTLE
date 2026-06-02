import { createMatch as createMatchInternal } from "./createMatch.ts";
import { submitAction as submitActionInternal, submitPromptResponse } from "./submitAction.ts";

export class MatchStore {
  constructor() {
    this.matches = new Map();
  }

  createMatch(options = {}) {
    const created = createMatchInternal(options);
    this.matches.set(created.match.matchId, created.match);
    return created;
  }

  getMatch(matchId) {
    const match = this.matches.get(matchId);
    if (!match) throw new Error(`Match ${matchId} not found.`);
    return match;
  }

  listMatches() {
    return [...this.matches.values()].map((match) => ({
      matchId: match.matchId,
      mode: match.mode,
      seed: match.seed,
      phase: match.state.phase,
      winner: match.state.winner,
      isDraw: match.state.isDraw
    }));
  }

  submitAction(matchId, action, playerId = "P1") {
    return submitActionInternal(this.getMatch(matchId), action, playerId);
  }

  submitPrompt(matchId, playerId, promptId, response) {
    return submitPromptResponse(this.getMatch(matchId), playerId, promptId, response);
  }

  getReplay(matchId) {
    return this.getMatch(matchId).replay;
  }
}

export const defaultMatchStore = new MatchStore();
