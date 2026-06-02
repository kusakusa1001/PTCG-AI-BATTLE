import { applyAction, getObservationState, respondToPrompt } from "../../sim-core/src/index.ts";
import { recordReplayStep } from "./replayStore.ts";
import { runAiMove } from "./runAiMove.ts";

export function submitAction(match, action, playerId = "P1") {
  if (action.playerId !== playerId) throw new Error("Action playerId does not match submitting player.");
  match.state = applyAction(match.state, action);
  recordReplayStep(match, action);
  runAiMove(match);
  return getObservationState(match.state, playerId);
}

export function submitPromptResponse(match, playerId, promptId, response) {
  const payload = { ...response, promptId };
  match.state = respondToPrompt(match.state, playerId, payload);
  recordReplayStep(match, { type: "RESPOND_TO_PROMPT", playerId, payload });
  runAiMove(match);
  return getObservationState(match.state, playerId);
}
