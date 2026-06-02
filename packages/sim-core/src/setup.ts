import { isBasicPokemon, createPokemonInPlay } from "./card.ts";
import { createEmptyGameState } from "./gameState.ts";
import { addDebugLog, addPublicLog, hashState } from "./gameLog.ts";
import { createPlayerState } from "./playerState.ts";
import { makePrompt } from "./prompts.ts";
import { createRngState, shuffleWithSeed } from "./rng.ts";
import { PHASES, PROMPT_TYPES, clone, opponentOf } from "./types.ts";

export function validateDeck(deck, options = {}) {
  if (!options.allowShortDecks && deck.length !== 60) {
    throw new Error(`Deck must contain exactly 60 cards; received ${deck.length}.`);
  }
  for (const card of deck) {
    if (!card.cardId || !card.instanceId || !card.name || !card.cardType) {
      throw new Error("Deck contains a card missing required identity fields.");
    }
  }
  return true;
}

export function drawCardsInPlace(state, playerId, count) {
  const player = state.players[playerId];
  const drawn = [];
  for (let i = 0; i < count; i += 1) {
    if (player.deck.length === 0) break;
    drawn.push(player.deck.shift());
  }
  player.hand.push(...drawn);
  return drawn;
}

export function drawCards(state, playerId, count) {
  const next = clone(state);
  drawCardsInPlace(next, playerId, count);
  return next;
}

function resetOpeningHand(state, playerId) {
  const player = state.players[playerId];
  player.deck.push(...player.hand);
  player.hand = [];
  const shuffled = shuffleWithSeed(player.deck, state.rngState);
  player.deck = shuffled.cards;
  state.rngState = shuffled.rngState;
  drawCardsInPlace(state, playerId, 7);
}

function prepareOpeningHand(state, playerId) {
  const player = state.players[playerId];
  const shuffled = shuffleWithSeed(player.deck, state.rngState);
  player.deck = shuffled.cards;
  state.rngState = shuffled.rngState;
  drawCardsInPlace(state, playerId, 7);

  while (!player.hand.some(isBasicPokemon)) {
    player.mulliganCount += 1;
    player.revealedCardsMemory.push({
      reason: "MULLIGAN_NO_BASIC",
      cardNames: player.hand.map((card) => card.name)
    });
    addDebugLog(state, `${playerId} mulligan`, { count: player.mulliganCount });
    if (player.mulliganCount > state.setupState.maxSetupMulligans) {
      throw new Error(`${playerId} could not draw a Basic Pokémon after ${state.setupState.maxSetupMulligans} mulligans.`);
    }
    resetOpeningHand(state, playerId);
  }
}

function playerOrder(startingPlayerId) {
  return [startingPlayerId, opponentOf(startingPlayerId)];
}

export function createInitialGame(deckA, deckB, seed = "seed", options = {}) {
  validateDeck(deckA, options);
  validateDeck(deckB, options);
  const startingPlayerId = options.startingPlayerId || "P1";
  const rngState = createRngState(seed);
  const players = {
    P1: createPlayerState("P1", options.playerTypes?.P1 || "human", clone(deckA)),
    P2: createPlayerState("P2", options.playerTypes?.P2 || "ai", clone(deckB))
  };
  const state = createEmptyGameState(seed, rngState, players, startingPlayerId);
  state.phase = PHASES.SETUP;
  prepareOpeningHand(state, "P1");
  prepareOpeningHand(state, "P2");
  state.setupState.activeChoiceOrder = playerOrder(startingPlayerId);
  state.setupState.benchChoiceOrder = playerOrder(startingPlayerId);
  state.currentPlayerId = state.setupState.activeChoiceOrder[0];
  state.phase = PHASES.SETUP_CHOOSE_ACTIVE;
  addPublicLog(
    state,
    { type: "CREATE_GAME", playerId: startingPlayerId, payload: { seed } },
    "Game created, decks shuffled, opening hands drawn, and setup awaits Active selection.",
    "INITIAL"
  );
  state.stateHash = hashState(state);
  return state;
}

export function chooseActiveFromHand(state, playerId, handInstanceId) {
  const player = state.players[playerId];
  const index = player.hand.findIndex((card) => card.instanceId === handInstanceId && isBasicPokemon(card));
  if (index < 0) throw new Error("Selected Active must be a Basic Pokémon in hand.");
  const card = player.hand.splice(index, 1)[0];
  player.active = createPokemonInPlay(card, state.turnNumber);
  const nextIndex = state.setupState.activeChoiceIndex + 1;
  state.setupState.activeChoiceIndex = nextIndex;
  if (nextIndex < state.setupState.activeChoiceOrder.length) {
    state.currentPlayerId = state.setupState.activeChoiceOrder[nextIndex];
    state.phase = PHASES.SETUP_CHOOSE_ACTIVE;
  } else {
    state.setupState.benchChoiceIndex = 0;
    state.currentPlayerId = state.setupState.benchChoiceOrder[0];
    state.phase = PHASES.SETUP_CHOOSE_BENCH;
  }
  return card;
}

export function playBasicToBenchFromHand(state, playerId, handInstanceId) {
  const player = state.players[playerId];
  if (player.bench.length >= 5) throw new Error("Bench is full.");
  const index = player.hand.findIndex((card) => card.instanceId === handInstanceId && isBasicPokemon(card));
  if (index < 0) throw new Error("Selected card must be a Basic Pokémon in hand.");
  const card = player.hand.splice(index, 1)[0];
  player.bench.push(createPokemonInPlay(card, state.turnNumber));
  return card;
}

export function finishSetupBench(state, playerId) {
  const nextIndex = state.setupState.benchChoiceIndex + 1;
  state.setupState.benchChoiceIndex = nextIndex;
  if (nextIndex < state.setupState.benchChoiceOrder.length) {
    state.currentPlayerId = state.setupState.benchChoiceOrder[nextIndex];
    state.phase = PHASES.SETUP_CHOOSE_BENCH;
    return;
  }
  placePrizesAndContinue(state);
}

export function placePrizesAndContinue(state) {
  state.phase = PHASES.SETUP_PLACE_PRIZES;
  for (const playerId of ["P1", "P2"]) {
    const player = state.players[playerId];
    player.prizes.push(...player.deck.splice(0, 6));
  }
  const bonusOrder = [];
  for (const playerId of playerOrder(state.startingPlayerId)) {
    const opponent = state.players[opponentOf(playerId)];
    if (opponent.mulliganCount > 0) bonusOrder.push(playerId);
  }
  state.setupState.mulliganBonusOrder = bonusOrder;
  state.setupState.mulliganBonusIndex = 0;
  if (bonusOrder.length > 0) {
    setupNextMulliganBonusPrompt(state);
  } else {
    startTurn(state, state.startingPlayerId);
  }
}

export function setupNextMulliganBonusPrompt(state) {
  const playerId = state.setupState.mulliganBonusOrder[state.setupState.mulliganBonusIndex];
  const max = state.players[opponentOf(playerId)].mulliganCount;
  state.currentPlayerId = playerId;
  state.phase = PHASES.SETUP_MULLIGAN_BONUS_DRAW;
  state.pendingPrompt = makePrompt({
    playerId,
    promptType: PROMPT_TYPES.CHOOSE_MULLIGAN_BONUS_DRAW_COUNT,
    message: `Choose 0-${max} mulligan bonus cards to draw.`,
    min: 0,
    max,
    validChoices: Array.from({ length: max + 1 }, (_, count) => ({ count })),
    privateToPlayer: true
  });
}

export function resolveMulliganBonusDraw(state, playerId, count) {
  const max = state.players[opponentOf(playerId)].mulliganCount;
  if (count < 0 || count > max) throw new Error("Invalid mulligan bonus draw count.");
  drawCardsInPlace(state, playerId, count);
  state.pendingPrompt = null;
  state.setupState.mulliganBonusIndex += 1;
  if (state.setupState.mulliganBonusIndex < state.setupState.mulliganBonusOrder.length) {
    setupNextMulliganBonusPrompt(state);
  } else {
    startTurn(state, state.startingPlayerId);
  }
}

export function startTurn(state, playerId) {
  state.currentPlayerId = playerId;
  state.turnNumber += 1;
  state.phase = PHASES.TURN_START;
  const player = state.players[playerId];
  player.supporterUsedThisTurn = false;
  player.energyAttachedThisTurn = false;
  player.retreatedThisTurn = false;
  player.stadiumPlayedThisTurn = false;
  player.hasDrawnForTurn = false;
  player.turnFlags = {};
  for (const pokemon of [player.active, ...player.bench].filter(Boolean)) {
    pokemon.usedAbilitiesThisTurn = [];
    pokemon.movedToActiveThisTurn = false;
  }
  if (player.deck.length === 0) {
    state.winner = opponentOf(playerId);
    state.isDraw = false;
    state.winReason = "OPPONENT_DECK_OUT";
    state.phase = PHASES.GAME_OVER;
    return state;
  }
  drawCardsInPlace(state, playerId, 1);
  player.hasDrawnForTurn = true;
  state.phase = PHASES.MAIN;
  return state;
}
