import { canEffectProduceChange } from "./effectResolution.ts";
import { canPayCost, isBasicPokemon, isEnergy, isEvolutionPokemon, isTrainer, TRAINER_SUBTYPES } from "./card.ts";
import { allInPlayRefs } from "./zones.ts";
import { PHASES, actionMatches, makeAction } from "./types.ts";

function currentPlayerOnly(state, playerId) {
  return state.currentPlayerId === playerId;
}

function openingTurnFor(player) {
  return !player.firstTurnCompleted;
}

function legalSetupChooseActive(state, playerId) {
  const player = state.players[playerId];
  return player.hand
    .filter(isBasicPokemon)
    .map((card) => makeAction("CHOOSE_ACTIVE", playerId, { handInstanceId: card.instanceId }));
}

function legalSetupBench(state, playerId) {
  const player = state.players[playerId];
  const actions = [];
  if (player.bench.length < 5) {
    for (const card of player.hand.filter(isBasicPokemon)) {
      actions.push(makeAction("PLAY_BASIC_TO_BENCH", playerId, { handInstanceId: card.instanceId }));
    }
  }
  actions.push(makeAction("FINISH_SETUP_BENCH", playerId, {}));
  return actions;
}

function legalMulliganBonus(state, playerId) {
  const prompt = state.pendingPrompt;
  if (!prompt || prompt.playerId !== playerId) return [];
  return prompt.validChoices.map((choice) => makeAction("MULLIGAN_BONUS_DRAW", playerId, { count: choice.count }));
}

function legalReplacement(state, playerId) {
  const player = state.players[playerId];
  return player.bench.map((pokemon) => makeAction("CHOOSE_NEW_ACTIVE", playerId, { benchInstanceId: pokemon.instanceId }));
}

function targetRefs(player) {
  return allInPlayRefs(player).map((ref) => ({
    targetInstanceId: ref.pokemon.instanceId,
    zone: ref.zone,
    index: ref.index
  }));
}

function legalMain(state, playerId) {
  const player = state.players[playerId];
  const actions = [makeAction("END_TURN", playerId, {})];
  if (state.phase !== PHASES.MAIN || !currentPlayerOnly(state, playerId)) return actions;

  if (player.bench.length < 5) {
    for (const card of player.hand.filter(isBasicPokemon)) {
      actions.push(makeAction("PLAY_BASIC_TO_BENCH", playerId, { handInstanceId: card.instanceId }));
    }
  }

  if (!player.energyAttachedThisTurn) {
    for (const card of player.hand.filter(isEnergy)) {
      for (const target of targetRefs(player)) {
        actions.push(makeAction("ATTACH_ENERGY", playerId, {
          handInstanceId: card.instanceId,
          targetInstanceId: target.targetInstanceId,
          source: "MANUAL_FROM_HAND"
        }));
      }
    }
  }

  for (const card of player.hand.filter((c) => isTrainer(c, TRAINER_SUBTYPES.SUPPORTER))) {
    const firstPlayerOpening = playerId === state.startingPlayerId && openingTurnFor(player);
    if (!player.supporterUsedThisTurn && !firstPlayerOpening && canEffectProduceChange(state, playerId, card.effectId)) {
      actions.push(makeAction("PLAY_SUPPORTER", playerId, { handInstanceId: card.instanceId, effectId: card.effectId }));
    }
  }

  for (const card of player.hand.filter((c) => isTrainer(c, TRAINER_SUBTYPES.ITEM))) {
    if (canEffectProduceChange(state, playerId, card.effectId)) {
      actions.push(makeAction("PLAY_ITEM", playerId, { handInstanceId: card.instanceId, effectId: card.effectId }));
    }
  }

  for (const card of player.hand.filter((c) => isTrainer(c, TRAINER_SUBTYPES.TOOL))) {
    for (const target of targetRefs(player)) {
      const ref = allInPlayRefs(player).find((candidate) => candidate.pokemon.instanceId === target.targetInstanceId);
      if (ref && !ref.pokemon.tool) {
        actions.push(makeAction("PLAY_TOOL", playerId, { handInstanceId: card.instanceId, targetInstanceId: target.targetInstanceId }));
      }
    }
  }

  for (const card of player.hand.filter((c) => isTrainer(c, TRAINER_SUBTYPES.STADIUM))) {
    if (!player.stadiumPlayedThisTurn && state.stadium?.cardId !== card.cardId) {
      actions.push(makeAction("PLAY_STADIUM", playerId, { handInstanceId: card.instanceId }));
    }
  }

  if (!openingTurnFor(player)) {
    for (const card of player.hand.filter(isEvolutionPokemon)) {
      for (const ref of allInPlayRefs(player)) {
        const pokemon = ref.pokemon;
        const canEvolve =
          pokemon.card.name === card.evolvesFrom &&
          pokemon.turnEnteredPlay < state.turnNumber &&
          pokemon.turnEvolved !== state.turnNumber;
        if (canEvolve) {
          actions.push(makeAction("EVOLVE_POKEMON", playerId, {
            handInstanceId: card.instanceId,
            targetInstanceId: pokemon.instanceId
          }));
        }
      }
    }
  }

  if (player.active && player.bench.length > 0 && !player.retreatedThisTurn) {
    const cannotRetreat =
      player.active.status.asleep ||
      player.active.status.paralyzed ||
      player.active.temporaryEffects.some((effect) => effect.kind === "CANNOT_RETREAT");
    if (!cannotRetreat && player.active.attachedEnergy.length >= (player.active.card.retreatCost || 0)) {
      for (const benchPokemon of player.bench) {
        actions.push(makeAction("RETREAT", playerId, { benchInstanceId: benchPokemon.instanceId }));
      }
    }
  }

  if (player.active) {
    const cannotAttack = player.active.status.asleep || player.active.status.paralyzed;
    player.active.card.attacks.forEach((attack, attackIndex) => {
      const firstPlayerOpening = playerId === state.startingPlayerId && openingTurnFor(player);
      if (!cannotAttack && canPayCost(player.active, attack) && (!firstPlayerOpening || attack.allowFirstTurnAttack)) {
        actions.push(makeAction("ATTACK", playerId, { attackIndex }));
      }
    });
  }

  actions.push(makeAction("CONCEDE", playerId, {}));
  return actions;
}

export function getLegalActions(state, playerId) {
  if (state.phase === PHASES.GAME_OVER || state.winner || state.isDraw) return [];
  if (state.pendingPrompt && state.pendingPrompt.playerId !== playerId) return [];
  if (state.phase === PHASES.PROMPT_RESOLUTION && state.pendingPrompt?.playerId === playerId) {
    return [makeAction("RESPOND_TO_PROMPT", playerId, { promptId: state.pendingPrompt.promptId })];
  }
  if (!currentPlayerOnly(state, playerId)) return [];
  if (state.phase === PHASES.SETUP_CHOOSE_ACTIVE) return legalSetupChooseActive(state, playerId);
  if (state.phase === PHASES.SETUP_CHOOSE_BENCH) return legalSetupBench(state, playerId);
  if (state.phase === PHASES.SETUP_MULLIGAN_BONUS_DRAW) return legalMulliganBonus(state, playerId);
  if (state.phase === PHASES.REPLACE_ACTIVE_AFTER_KO) return legalReplacement(state, playerId);
  if (state.phase === PHASES.BETWEEN_TURNS_CHECKUP) return [makeAction("END_TURN", playerId, { checkup: true })];
  return legalMain(state, playerId);
}

export function validateAction(state, action) {
  if (action.type === "RESPOND_TO_PROMPT") {
    if (!state.pendingPrompt) throw new Error("No prompt is pending.");
    if (state.pendingPrompt.playerId !== action.playerId) throw new Error("Prompt belongs to a different player.");
    return true;
  }
  const legal = getLegalActions(state, action.playerId);
  if (!legal.some((candidate) => actionMatches(candidate, action))) {
    throw new Error(`Illegal action ${action.type} for ${action.playerId} during ${state.phase}.`);
  }
  return true;
}
