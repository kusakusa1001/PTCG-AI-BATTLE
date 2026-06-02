export const CARD_TYPES = {
  POKEMON: "POKEMON",
  ENERGY: "ENERGY",
  TRAINER: "TRAINER"
};

export const POKEMON_STAGES = {
  BASIC: "BASIC",
  STAGE1: "STAGE1",
  STAGE2: "STAGE2"
};

export const TRAINER_SUBTYPES = {
  ITEM: "ITEM",
  SUPPORTER: "SUPPORTER",
  TOOL: "TOOL",
  STADIUM: "STADIUM"
};

export const ENERGY_ATTACHMENT_SOURCES = {
  MANUAL_FROM_HAND: "MANUAL_FROM_HAND",
  EFFECT_FROM_HAND: "EFFECT_FROM_HAND",
  EFFECT_FROM_DECK: "EFFECT_FROM_DECK",
  EFFECT_FROM_DISCARD: "EFFECT_FROM_DISCARD"
};

export function isPokemon(card) {
  return card?.cardType === CARD_TYPES.POKEMON;
}

export function isBasicPokemon(card) {
  return isPokemon(card) && card.pokemonStage === POKEMON_STAGES.BASIC;
}

export function isEvolutionPokemon(card) {
  return isPokemon(card) && card.pokemonStage !== POKEMON_STAGES.BASIC;
}

export function isEnergy(card) {
  return card?.cardType === CARD_TYPES.ENERGY;
}

export function isTrainer(card, subtype) {
  return card?.cardType === CARD_TYPES.TRAINER && (!subtype || card.trainerSubtype === subtype);
}

export function createPokemonInPlay(card, turnNumber) {
  return {
    instanceId: card.instanceId,
    card,
    damage: 0,
    attachedCards: [],
    attachedEnergy: [],
    tool: null,
    evolvedFrom: null,
    evolutionStack: [card],
    turnEnteredPlay: turnNumber,
    turnEvolved: null,
    status: {
      poisoned: false,
      burned: false,
      asleep: false,
      paralyzed: false,
      confused: false
    },
    temporaryEffects: [],
    usedAbilitiesThisTurn: [],
    movedToActiveThisTurn: false
  };
}

export function pokemonHp(pokemon) {
  return pokemon?.card?.hp || 0;
}

export function remainingHp(pokemon) {
  return pokemonHp(pokemon) - (pokemon?.damage || 0);
}

export function energyCount(pokemon) {
  return pokemon?.attachedEnergy?.length || 0;
}

export function canPayCost(pokemon, attack) {
  return energyCount(pokemon) >= (attack?.cost?.length || 0);
}

export function clearOnLeaveActive(pokemon) {
  if (!pokemon) return pokemon;
  pokemon.status = {
    poisoned: false,
    burned: false,
    asleep: false,
    paralyzed: false,
    confused: false
  };
  pokemon.temporaryEffects = (pokemon.temporaryEffects || []).filter((effect) => !effect.clearOnLeaveActive);
  pokemon.movedToActiveThisTurn = false;
  return pokemon;
}
