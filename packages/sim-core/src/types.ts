export const PLAYER_IDS = ["P1", "P2"];

export const PHASES = {
  SETUP: "SETUP",
  SETUP_CHOOSE_ACTIVE: "SETUP_CHOOSE_ACTIVE",
  SETUP_CHOOSE_BENCH: "SETUP_CHOOSE_BENCH",
  SETUP_PLACE_PRIZES: "SETUP_PLACE_PRIZES",
  SETUP_MULLIGAN_BONUS_DRAW: "SETUP_MULLIGAN_BONUS_DRAW",
  TURN_START: "TURN_START",
  MAIN: "MAIN",
  PROMPT_RESOLUTION: "PROMPT_RESOLUTION",
  ATTACK_RESOLUTION: "ATTACK_RESOLUTION",
  BETWEEN_TURNS_CHECKUP: "BETWEEN_TURNS_CHECKUP",
  REPLACE_ACTIVE_AFTER_KO: "REPLACE_ACTIVE_AFTER_KO",
  GAME_OVER: "GAME_OVER"
};

export const ACTION_TYPES = [
  "CHOOSE_STARTING_PLAYER",
  "CHOOSE_ACTIVE",
  "PLAY_BASIC_TO_BENCH",
  "FINISH_SETUP_BENCH",
  "MULLIGAN_REVEAL",
  "MULLIGAN_BONUS_DRAW",
  "EVOLVE_POKEMON",
  "ATTACH_ENERGY",
  "PLAY_SUPPORTER",
  "PLAY_ITEM",
  "PLAY_TOOL",
  "PLAY_STADIUM",
  "RETREAT",
  "SWITCH_ACTIVE",
  "ATTACK",
  "END_TURN",
  "CHOOSE_NEW_ACTIVE",
  "RESPOND_TO_PROMPT",
  "CONCEDE"
];

export const PROMPT_TYPES = {
  CHOOSE_CARDS_FROM_HAND: "CHOOSE_CARDS_FROM_HAND",
  CHOOSE_CARDS_FROM_DECK: "CHOOSE_CARDS_FROM_DECK",
  CHOOSE_CARDS_FROM_DISCARD: "CHOOSE_CARDS_FROM_DISCARD",
  CHOOSE_POKEMON_IN_PLAY: "CHOOSE_POKEMON_IN_PLAY",
  CHOOSE_ACTIVE_FROM_HAND: "CHOOSE_ACTIVE_FROM_HAND",
  CHOOSE_ACTIVE_FROM_BENCH: "CHOOSE_ACTIVE_FROM_BENCH",
  CHOOSE_BENCH_BASICS_FROM_HAND: "CHOOSE_BENCH_BASICS_FROM_HAND",
  CHOOSE_MULLIGAN_BONUS_DRAW_COUNT: "CHOOSE_MULLIGAN_BONUS_DRAW_COUNT",
  CHOOSE_YES_NO: "CHOOSE_YES_NO",
  CHOOSE_ATTACK: "CHOOSE_ATTACK",
  ORDER_SIMULTANEOUS_EFFECTS: "ORDER_SIMULTANEOUS_EFFECTS",
  SEARCH_DECK: "SEARCH_DECK"
};

export const WIN_REASONS = {
  TOOK_ALL_PRIZES: "TOOK_ALL_PRIZES",
  OPPONENT_NO_POKEMON: "OPPONENT_NO_POKEMON",
  OPPONENT_DECK_OUT: "OPPONENT_DECK_OUT",
  SIMULTANEOUS_WIN_CONDITION: "SIMULTANEOUS_WIN_CONDITION",
  CONCEDE: "CONCEDE"
};

export function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function opponentOf(playerId) {
  return playerId === "P1" ? "P2" : "P1";
}

export function makeAction(type, playerId, payload = {}) {
  return { type, playerId, payload };
}

export function actionMatches(a, b) {
  return a.type === b.type && a.playerId === b.playerId && JSON.stringify(a.payload || {}) === JSON.stringify(b.payload || {});
}

export function allPokemon(player) {
  return [player.active, ...player.bench].filter(Boolean);
}

export function publicPromptInfo(prompt) {
  if (!prompt) return null;
  return {
    promptId: prompt.promptId,
    playerId: prompt.playerId,
    promptType: prompt.promptType,
    message: prompt.message,
    min: prompt.min,
    max: prompt.max,
    privateToPlayer: prompt.privateToPlayer
  };
}
