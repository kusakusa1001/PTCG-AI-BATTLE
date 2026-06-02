import { RandomAgent, SimpleHeuristicAgent } from "../../agents/src/index.ts";
import { applyAction, getLegalActions, getObservationState, respondToPrompt, PHASES } from "../../sim-core/src/index.ts";
import { recordReplayStep } from "./replayStore.ts";

export function createAgent(kind, seed) {
  if (kind === "heuristic") return new SimpleHeuristicAgent();
  return new RandomAgent(seed);
}

function isAiPlayer(match, playerId) {
  return match.playerTypes[playerId] === "ai";
}

export function runAiMove(match, limit = 250) {
  let steps = 0;
  while (steps < limit && match.state.phase !== PHASES.GAME_OVER) {
    steps += 1;
    const currentPlayerId = match.state.currentPlayerId;

    if (match.state.phase === PHASES.BETWEEN_TURNS_CHECKUP) {
      const action = { type: "END_TURN", playerId: currentPlayerId, payload: { checkup: true } };
      match.state = applyAction(match.state, action);
      recordReplayStep(match, action);
      continue;
    }

    if (!isAiPlayer(match, currentPlayerId)) break;

    const observation = getObservationState(match.state, currentPlayerId);
    const agent = match.agents[currentPlayerId];
    if (match.state.pendingPrompt && match.state.pendingPrompt.playerId === currentPlayerId && match.state.phase === PHASES.PROMPT_RESOLUTION) {
      const response = agent.choosePromptResponse(observation, observation.pendingPrompt);
      match.state = respondToPrompt(match.state, currentPlayerId, response);
      recordReplayStep(match, { type: "RESPOND_TO_PROMPT", playerId: currentPlayerId, payload: response });
      continue;
    }

    const legalActions = getLegalActions(match.state, currentPlayerId);
    if (legalActions.length === 0) break;
    const action = agent.chooseAction(observation, legalActions);
    match.state = applyAction(match.state, action);
    recordReplayStep(match, action);
  }
  if (steps >= limit) {
    throw new Error("AI move limit reached; possible loop.");
  }
  return match;
}
