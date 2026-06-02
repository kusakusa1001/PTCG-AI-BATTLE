import { calculateDamage } from "./damage.ts";
import { clearOnLeaveActive, createPokemonInPlay, ENERGY_ATTACHMENT_SOURCES, isBasicPokemon } from "./card.ts";
import { canEffectProduceChange } from "./effectResolution.ts";
import { addPublicLog, hashState } from "./gameLog.ts";
import { chooseNewActiveAfterKO, resolveKnockouts } from "./knockout.ts";
import { runPokemonCheckup } from "./pokemonCheck.ts";
import { searchDeck } from "./prompts.ts";
import {
  chooseActiveFromHand,
  drawCardsInPlace,
  finishSetupBench,
  playBasicToBenchFromHand,
  resolveMulliganBonusDraw
} from "./setup.ts";
import { checkTerminal, concede } from "./terminal.ts";
import { PHASES, clone, opponentOf } from "./types.ts";
import { allInPlayRefs, findInPlay, removeFromZone } from "./zones.ts";
import { shuffleWithSeed } from "./rng.ts";
import { validateAction } from "./legalActions.ts";

function removeHandCard(player, instanceId) {
  const card = removeFromZone(player.hand, instanceId);
  if (!card) throw new Error("Card is not in hand.");
  return card;
}

function requirePokemonInPlay(player, instanceId) {
  const ref = findInPlay(player, instanceId);
  if (!ref) throw new Error("Target Pokémon is not in play.");
  return ref;
}

function switchWithBench(player, benchInstanceId) {
  const index = player.bench.findIndex((pokemon) => pokemon.instanceId === benchInstanceId);
  if (index < 0) throw new Error("Bench target does not exist.");
  const oldActive = clearOnLeaveActive(player.active);
  const newActive = clearOnLeaveActive(player.bench.splice(index, 1)[0]);
  newActive.movedToActiveThisTurn = true;
  player.active = newActive;
  player.bench.push(oldActive);
}

function playSupporter(state, playerId, card) {
  const player = state.players[playerId];
  if (!canEffectProduceChange(state, playerId, card.effectId)) throw new Error("Supporter would not change game state.");
  if (card.effectId === "DRAW_3") drawCardsInPlace(state, playerId, 3);
  player.supporterUsedThisTurn = true;
  player.discard.push(card);
}

function playImmediateItem(state, playerId, card, payload) {
  const player = state.players[playerId];
  if (!canEffectProduceChange(state, playerId, card.effectId)) throw new Error("Item would not change game state.");
  if (card.effectId === "DRAW_2") {
    drawCardsInPlace(state, playerId, 2);
  } else if (card.effectId === "HEAL_30") {
    const target =
      payload.targetInstanceId
        ? requirePokemonInPlay(player, payload.targetInstanceId).pokemon
        : allInPlayRefs(player).find((ref) => ref.pokemon.damage > 0)?.pokemon;
    if (!target) throw new Error("No damaged Pokémon can be healed.");
    target.damage = Math.max(0, target.damage - 30);
  } else if (card.effectId === "SWITCH_ACTIVE") {
    const benchTarget = payload.benchInstanceId || player.bench[0]?.instanceId;
    switchWithBench(player, benchTarget);
  }
  player.discard.push(card);
}

function startSearchPrompt(state, playerId, card) {
  const destination = card.effectId === "SEARCH_BASIC_TO_BENCH" ? "BENCH" : "HAND";
  state.players[playerId].discard.push(card);
  state.pendingPrompt = searchDeck(state, playerId, "BASIC_POKEMON", {
    message: destination === "BENCH" ? "Choose a Basic Pokémon from your deck to put onto Bench." : "Choose a Basic Pokémon from your deck to add to hand.",
    min: 1,
    max: 1,
    sourceEffectId: card.effectId,
    revealChosenToOpponent: true,
    shuffleAfter: true,
    context: { destination }
  });
  state.phase = PHASES.PROMPT_RESOLUTION;
}

function respondToSearchPrompt(state, action) {
  const prompt = state.pendingPrompt;
  if (!prompt || prompt.promptType !== "SEARCH_DECK") throw new Error("No SEARCH_DECK prompt is pending.");
  if (prompt.promptId !== action.payload.promptId) throw new Error("Prompt id mismatch.");
  const selected = action.payload.selectedInstanceIds || [];
  if (selected.length < prompt.min || selected.length > prompt.max) throw new Error("Invalid number of selected cards.");
  const validIds = new Set(prompt.validChoices.map((choice) => choice.instanceId));
  for (const id of selected) {
    if (!validIds.has(id)) throw new Error("Selected card is not a valid prompt choice.");
  }
  const player = state.players[action.playerId];
  const revealedCards = [];
  for (const id of selected) {
    const card = removeFromZone(player.deck, id);
    if (!card || !isBasicPokemon(card)) throw new Error("Selected card is no longer in deck or is not Basic.");
    revealedCards.push({ cardId: card.cardId, name: card.name });
    if (prompt.context.destination === "BENCH") {
      if (player.bench.length >= 5) throw new Error("Bench is full.");
      const pokemon = createPokemonInPlay(card, state.turnNumber);
      pokemon.turnEnteredPlay = state.turnNumber;
      player.bench.push(pokemon);
    } else {
      player.hand.push(card);
    }
  }
  if (prompt.shuffleAfter) {
    const shuffled = shuffleWithSeed(player.deck, state.rngState);
    player.deck = shuffled.cards;
    state.rngState = shuffled.rngState;
  }
  state.pendingPrompt = null;
  state.phase = PHASES.MAIN;
  return revealedCards;
}

function evolvePokemon(state, playerId, evolutionCard, targetInstanceId) {
  const player = state.players[playerId];
  const ref = requirePokemonInPlay(player, targetInstanceId);
  const pokemon = ref.pokemon;
  if (pokemon.card.name !== evolutionCard.evolvesFrom) throw new Error("Evolution does not match target.");
  pokemon.evolvedFrom = pokemon.card;
  pokemon.evolutionStack.push(evolutionCard);
  pokemon.card = evolutionCard;
  pokemon.instanceId = evolutionCard.instanceId;
  pokemon.turnEvolved = state.turnNumber;
  pokemon.status = {
    poisoned: false,
    burned: false,
    asleep: false,
    paralyzed: false,
    confused: false
  };
}

function attachEnergy(state, playerId, energyCard, targetInstanceId, source) {
  const player = state.players[playerId];
  const ref = requirePokemonInPlay(player, targetInstanceId);
  ref.pokemon.attachedEnergy.push(energyCard);
  if (source === ENERGY_ATTACHMENT_SOURCES.MANUAL_FROM_HAND || source === "MANUAL_FROM_HAND") {
    player.energyAttachedThisTurn = true;
  }
}

function useAttack(state, playerId, attackIndex) {
  const player = state.players[playerId];
  const opponent = state.players[opponentOf(playerId)];
  const attacker = player.active;
  const defender = opponent.active;
  if (!attacker || !defender) throw new Error("Both players need Active Pokémon for an attack.");
  const attack = attacker.card.attacks[attackIndex];
  const result = calculateDamage(state, { attacker, defender, attack, attackIndex });
  defender.damage += result.damage;
  if (attack.selfDamage) attacker.damage += attack.selfDamage;
  state.effectQueue.push({ type: "ATTACK_DAMAGE_RESOLVED", result });
  player.firstTurnCompleted = true;
  state.setupState.afterReplacement = {
    phase: PHASES.BETWEEN_TURNS_CHECKUP,
    currentPlayerId: playerId,
    nextPlayerId: opponentOf(playerId)
  };
  resolveKnockouts(state, playerId);
  if (state.phase !== PHASES.REPLACE_ACTIVE_AFTER_KO && state.phase !== PHASES.GAME_OVER) {
    state.currentPlayerId = playerId;
    state.phase = PHASES.BETWEEN_TURNS_CHECKUP;
  }
}

function finishMainTurn(state, playerId) {
  state.players[playerId].firstTurnCompleted = true;
  state.setupState.afterReplacement = {
    phase: PHASES.TURN_START,
    nextPlayerId: opponentOf(playerId)
  };
  state.phase = PHASES.BETWEEN_TURNS_CHECKUP;
}

export function applyAction(state, action) {
  validateAction(state, action);
  const beforeHash = hashState(state);
  const next = clone(state);
  let summary = `${action.playerId} performed ${action.type}.`;
  let revealedCards = [];

  if (action.type === "CHOOSE_ACTIVE") {
    const card = chooseActiveFromHand(next, action.playerId, action.payload.handInstanceId);
    summary = `${action.playerId} chose an Active Pokémon.`;
    revealedCards = [{ cardId: card.cardId, name: card.name }];
  } else if (action.type === "PLAY_BASIC_TO_BENCH") {
    const card = playBasicToBenchFromHand(next, action.playerId, action.payload.handInstanceId);
    summary = `${action.playerId} put a Basic Pokémon onto Bench.`;
    revealedCards = [{ cardId: card.cardId, name: card.name }];
  } else if (action.type === "FINISH_SETUP_BENCH") {
    finishSetupBench(next, action.playerId);
    summary = `${action.playerId} finished setup Bench selection.`;
  } else if (action.type === "MULLIGAN_BONUS_DRAW") {
    resolveMulliganBonusDraw(next, action.playerId, action.payload.count);
    summary = `${action.playerId} drew ${action.payload.count} mulligan bonus card(s).`;
  } else if (action.type === "ATTACH_ENERGY") {
    const player = next.players[action.playerId];
    const card = removeHandCard(player, action.payload.handInstanceId);
    attachEnergy(next, action.playerId, card, action.payload.targetInstanceId, action.payload.source);
    summary = `${action.playerId} attached an Energy from hand.`;
  } else if (action.type === "PLAY_SUPPORTER") {
    const player = next.players[action.playerId];
    const card = removeHandCard(player, action.payload.handInstanceId);
    playSupporter(next, action.playerId, card);
    summary = `${action.playerId} played a Supporter.`;
    revealedCards = [{ cardId: card.cardId, name: card.name }];
  } else if (action.type === "PLAY_ITEM") {
    const player = next.players[action.playerId];
    const card = removeHandCard(player, action.payload.handInstanceId);
    if (card.effectId === "SEARCH_BASIC_TO_HAND" || card.effectId === "SEARCH_BASIC_TO_BENCH") {
      startSearchPrompt(next, action.playerId, card);
    } else {
      playImmediateItem(next, action.playerId, card, action.payload);
    }
    summary = `${action.playerId} played an Item.`;
    revealedCards = [{ cardId: card.cardId, name: card.name }];
  } else if (action.type === "PLAY_TOOL") {
    const player = next.players[action.playerId];
    const card = removeHandCard(player, action.payload.handInstanceId);
    const target = requirePokemonInPlay(player, action.payload.targetInstanceId).pokemon;
    if (target.tool) throw new Error("Pokémon already has a Tool.");
    target.tool = card;
    summary = `${action.playerId} attached a Pokémon Tool.`;
    revealedCards = [{ cardId: card.cardId, name: card.name }];
  } else if (action.type === "PLAY_STADIUM") {
    const player = next.players[action.playerId];
    const card = removeHandCard(player, action.payload.handInstanceId);
    if (next.stadium) next.players[next.stadium.ownerId].discard.push(next.stadium.card);
    next.stadium = { ownerId: action.playerId, card };
    player.stadiumPlayedThisTurn = true;
    summary = `${action.playerId} played a Stadium.`;
    revealedCards = [{ cardId: card.cardId, name: card.name }];
  } else if (action.type === "EVOLVE_POKEMON") {
    const player = next.players[action.playerId];
    const card = removeHandCard(player, action.payload.handInstanceId);
    evolvePokemon(next, action.playerId, card, action.payload.targetInstanceId);
    summary = `${action.playerId} evolved a Pokémon.`;
    revealedCards = [{ cardId: card.cardId, name: card.name }];
  } else if (action.type === "RETREAT") {
    const player = next.players[action.playerId];
    const cost = player.active.card.retreatCost || 0;
    const discarded = player.active.attachedEnergy.splice(0, cost);
    player.discard.push(...discarded);
    switchWithBench(player, action.payload.benchInstanceId);
    player.retreatedThisTurn = true;
    summary = `${action.playerId} retreated.`;
  } else if (action.type === "SWITCH_ACTIVE") {
    switchWithBench(next.players[action.playerId], action.payload.benchInstanceId);
    summary = `${action.playerId} switched Active Pokémon.`;
  } else if (action.type === "ATTACK") {
    next.phase = PHASES.ATTACK_RESOLUTION;
    useAttack(next, action.playerId, action.payload.attackIndex);
    summary = `${action.playerId} attacked.`;
  } else if (action.type === "END_TURN") {
    if (state.phase === PHASES.BETWEEN_TURNS_CHECKUP) {
      runPokemonCheckup(next);
      summary = "Pokémon Checkup resolved.";
    } else {
      finishMainTurn(next, action.playerId);
      summary = `${action.playerId} ended the turn and entered Pokémon Checkup.`;
    }
  } else if (action.type === "CHOOSE_NEW_ACTIVE") {
    chooseNewActiveAfterKO(next, action.playerId, action.payload.benchInstanceId);
    summary = `${action.playerId} chose a new Active Pokémon.`;
  } else if (action.type === "RESPOND_TO_PROMPT") {
    if (next.pendingPrompt?.promptType === "SEARCH_DECK") {
      revealedCards = respondToSearchPrompt(next, action);
      summary = `${action.playerId} resolved a deck-search prompt.`;
    } else {
      throw new Error(`Unsupported prompt response for ${next.pendingPrompt?.promptType}.`);
    }
  } else if (action.type === "CONCEDE") {
    concede(next, action.playerId);
    summary = `${action.playerId} conceded.`;
  } else {
    throw new Error(`Action type ${action.type} is declared but not implemented in this MVP.`);
  }

  if (![
    PHASES.SETUP,
    PHASES.SETUP_CHOOSE_ACTIVE,
    PHASES.SETUP_CHOOSE_BENCH,
    PHASES.SETUP_PLACE_PRIZES,
    PHASES.SETUP_MULLIGAN_BONUS_DRAW
  ].includes(next.phase)) {
    checkTerminal(next);
  }
  addPublicLog(next, action, summary, beforeHash, revealedCards);
  return next;
}

export function respondToPrompt(state, playerId, response) {
  return applyAction(state, {
    type: "RESPOND_TO_PROMPT",
    playerId,
    payload: response
  });
}
