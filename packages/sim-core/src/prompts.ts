import { PROMPT_TYPES, clone } from "./types.ts";
import { isBasicPokemon } from "./card.ts";

let promptCounter = 1;

export function nextPromptId(prefix = "prompt") {
  const id = `${prefix}-${promptCounter}`;
  promptCounter += 1;
  return id;
}

export function makePrompt(options) {
  return {
    promptId: options.promptId || nextPromptId(options.promptType || "prompt"),
    playerId: options.playerId,
    promptType: options.promptType,
    message: options.message || "",
    min: options.min ?? 0,
    max: options.max ?? 1,
    filter: options.filter || null,
    validChoices: options.validChoices || [],
    revealChosenToOpponent: Boolean(options.revealChosenToOpponent),
    shuffleAfter: Boolean(options.shuffleAfter),
    sourceEffectId: options.sourceEffectId || null,
    privateToPlayer: options.privateToPlayer !== false,
    context: options.context || {}
  };
}

export function getPrompt(state, playerId) {
  if (!state.pendingPrompt) return null;
  if (state.pendingPrompt.playerId !== playerId) return null;
  return clone(state.pendingPrompt);
}

export function searchDeck(state, playerId, filter, options = {}) {
  const player = state.players[playerId];
  const validChoices = player.deck
    .filter((card) => {
      if (filter === "BASIC_POKEMON") return isBasicPokemon(card);
      return true;
    })
    .map((card) => ({
      instanceId: card.instanceId,
      cardId: card.cardId,
      name: card.name,
      cardType: card.cardType,
      pokemonStage: card.pokemonStage,
      hp: card.hp
    }));

  return makePrompt({
    playerId,
    promptType: PROMPT_TYPES.SEARCH_DECK,
    message: options.message || "Search your deck.",
    min: options.min ?? 0,
    max: options.max ?? 1,
    filter,
    validChoices,
    revealChosenToOpponent: Boolean(options.revealChosenToOpponent),
    shuffleAfter: options.shuffleAfter !== false,
    sourceEffectId: options.sourceEffectId || null,
    privateToPlayer: true,
    context: options.context || {}
  });
}

export function respondToPrompt(state, playerId, response) {
  throw new Error("respondToPrompt is implemented in applyAction.ts; import it from the package index.");
}
