import { getLegalActions } from "./legalActions.ts";
import { getPrompt } from "./prompts.ts";
import { clone, opponentOf } from "./types.ts";

function publicPokemon(pokemon) {
  if (!pokemon) return null;
  return {
    instanceId: pokemon.instanceId,
    card: {
      cardId: pokemon.card.cardId,
      instanceId: pokemon.card.instanceId,
      name: pokemon.card.name,
      cardType: pokemon.card.cardType,
      pokemonStage: pokemon.card.pokemonStage,
      evolvesFrom: pokemon.card.evolvesFrom,
      hp: pokemon.card.hp,
      type: pokemon.card.type,
      weakness: pokemon.card.weakness,
      resistance: pokemon.card.resistance,
      retreatCost: pokemon.card.retreatCost,
      attacks: pokemon.card.attacks,
      trainerSubtype: pokemon.card.trainerSubtype,
      energyType: pokemon.card.energyType,
      isBasicEnergy: pokemon.card.isBasicEnergy,
      prizeCardsOnKO: pokemon.card.prizeCardsOnKO,
      tags: pokemon.card.tags,
      effectId: pokemon.card.effectId
    },
    damage: pokemon.damage,
    attachedEnergyCount: pokemon.attachedEnergy.length,
    attachedCardsCount: pokemon.attachedCards.length,
    tool: pokemon.tool ? { cardId: pokemon.tool.cardId, name: pokemon.tool.name } : null,
    evolvedFrom: pokemon.evolvedFrom ? { cardId: pokemon.evolvedFrom.cardId, name: pokemon.evolvedFrom.name } : null,
    evolutionStackCount: pokemon.evolutionStack.length,
    turnEnteredPlay: pokemon.turnEnteredPlay,
    turnEvolved: pokemon.turnEvolved,
    status: clone(pokemon.status),
    temporaryEffects: clone(pokemon.temporaryEffects)
  };
}

function selfView(player) {
  return {
    playerId: player.playerId,
    playerType: player.playerType,
    hand: clone(player.hand),
    handCount: player.hand.length,
    active: publicPokemon(player.active),
    bench: player.bench.map(publicPokemon),
    discard: clone(player.discard),
    deckCount: player.deck.length,
    prizeCount: player.prizes.length,
    mulliganCount: player.mulliganCount,
    supporterUsedThisTurn: player.supporterUsedThisTurn,
    energyAttachedThisTurn: player.energyAttachedThisTurn,
    retreatedThisTurn: player.retreatedThisTurn,
    stadiumPlayedThisTurn: player.stadiumPlayedThisTurn,
    hasDrawnForTurn: player.hasDrawnForTurn,
    firstTurnCompleted: player.firstTurnCompleted
  };
}

function opponentView(player) {
  return {
    playerId: player.playerId,
    playerType: player.playerType,
    handCount: player.hand.length,
    active: publicPokemon(player.active),
    bench: player.bench.map(publicPokemon),
    discard: clone(player.discard),
    deckCount: player.deck.length,
    prizeCount: player.prizes.length,
    mulliganCount: player.mulliganCount,
    supporterUsedThisTurn: player.supporterUsedThisTurn,
    energyAttachedThisTurn: player.energyAttachedThisTurn,
    retreatedThisTurn: player.retreatedThisTurn,
    stadiumPlayedThisTurn: player.stadiumPlayedThisTurn,
    hasDrawnForTurn: player.hasDrawnForTurn,
    firstTurnCompleted: player.firstTurnCompleted
  };
}

export function getObservationState(state, playerId) {
  const opponentId = opponentOf(playerId);
  const prompt = getPrompt(state, playerId);
  return {
    playerId,
    seed: state.seed,
    currentPlayerId: state.currentPlayerId,
    startingPlayerId: state.startingPlayerId,
    turnNumber: state.turnNumber,
    phase: state.phase,
    winner: state.winner,
    isDraw: state.isDraw,
    winReason: state.winReason,
    stadium: state.stadium ? { ownerId: state.stadium.ownerId, card: state.stadium.card } : null,
    players: {
      self: selfView(state.players[playerId]),
      opponent: opponentView(state.players[opponentId])
    },
    pendingPrompt: prompt,
    legalActions: getLegalActions(state, playerId),
    log: clone(state.log)
  };
}
