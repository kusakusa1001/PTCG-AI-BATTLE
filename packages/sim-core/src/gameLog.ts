import { createHash } from "node:crypto";
import { clone, publicPromptInfo } from "./types.ts";

function stableStringify(value) {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  const keys = Object.keys(value).sort();
  return `{${keys.map((key) => `${JSON.stringify(key)}:${stableStringify(value[key])}`).join(",")}}`;
}

export function hashState(state) {
  const copy = clone(state);
  delete copy.stateHash;
  return createHash("sha256").update(stableStringify(copy)).digest("hex").slice(0, 16);
}

export function sanitizeAction(action) {
  return {
    type: action.type,
    playerId: action.playerId,
    payload: action.payload || {}
  };
}

export function addPublicLog(state, action, publicSummary, stateHashBefore, revealedCards = []) {
  const stateHashAfter = hashState(state);
  const entry = {
    stepNumber: state.log.length + 1,
    turnNumber: state.turnNumber,
    phase: state.phase,
    playerId: action.playerId,
    action: sanitizeAction(action),
    publicSummary,
    stateHashBefore,
    stateHashAfter,
    timestamp: `step-${state.log.length + 1}`,
    pendingPrompt: publicPromptInfo(state.pendingPrompt),
    revealedCards
  };
  state.log.push(entry);
  state.stateHash = stateHashAfter;
  return state;
}

export function addDebugLog(state, message, data = {}) {
  state.debugLog.push({
    stepNumber: state.debugLog.length + 1,
    message,
    data
  });
  return state;
}
