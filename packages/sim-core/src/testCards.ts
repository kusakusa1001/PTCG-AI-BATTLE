import { CARD_TYPES, POKEMON_STAGES, TRAINER_SUBTYPES } from "./card.ts";

function baseCard(overrides) {
  return {
    cardId: overrides.cardId,
    instanceId: overrides.instanceId || overrides.cardId,
    name: overrides.name,
    cardType: overrides.cardType,
    pokemonStage: overrides.pokemonStage || null,
    evolvesFrom: overrides.evolvesFrom || null,
    hp: overrides.hp || null,
    type: overrides.type || null,
    weakness: overrides.weakness || null,
    resistance: overrides.resistance || null,
    retreatCost: overrides.retreatCost || 0,
    attacks: overrides.attacks || [],
    abilities: overrides.abilities || [],
    trainerSubtype: overrides.trainerSubtype || null,
    energyType: overrides.energyType || null,
    isBasicEnergy: Boolean(overrides.isBasicEnergy),
    prizeCardsOnKO: overrides.prizeCardsOnKO || 1,
    tags: overrides.tags || [],
    effectId: overrides.effectId || null,
    specialEnergyRules: overrides.specialEnergyRules || null
  };
}

export const testCardTemplates = {
  basic60: baseCard({
    cardId: "test-basic-60",
    name: "Test Basic 60HP",
    cardType: CARD_TYPES.POKEMON,
    pokemonStage: POKEMON_STAGES.BASIC,
    hp: 60,
    type: "COLORLESS",
    retreatCost: 1,
    attacks: [{ name: "Tap", cost: ["COLORLESS"], damage: 30, allowFirstTurnAttack: false, damageModifiers: [] }]
  }),
  basic90: baseCard({
    cardId: "test-basic-90",
    name: "Test Basic 90HP",
    cardType: CARD_TYPES.POKEMON,
    pokemonStage: POKEMON_STAGES.BASIC,
    hp: 90,
    type: "COLORLESS",
    retreatCost: 1,
    attacks: [{ name: "Heavy Hit", cost: ["COLORLESS"], damage: 50, allowFirstTurnAttack: false, damageModifiers: [] }]
  }),
  basic30: baseCard({
    cardId: "test-basic-30",
    name: "Test Basic 30HP",
    cardType: CARD_TYPES.POKEMON,
    pokemonStage: POKEMON_STAGES.BASIC,
    hp: 30,
    type: "COLORLESS",
    retreatCost: 0,
    attacks: [{ name: "Mutual Spark", cost: ["COLORLESS"], damage: 30, selfDamage: 30, allowFirstTurnAttack: false, damageModifiers: [] }]
  }),
  stage1: baseCard({
    cardId: "test-stage1-120",
    name: "Test Stage1 120HP",
    cardType: CARD_TYPES.POKEMON,
    pokemonStage: POKEMON_STAGES.STAGE1,
    evolvesFrom: "Test Basic 60HP",
    hp: 120,
    type: "COLORLESS",
    retreatCost: 2,
    attacks: [{ name: "Stage Strike", cost: ["COLORLESS", "COLORLESS"], damage: 80, allowFirstTurnAttack: false, damageModifiers: [] }]
  }),
  energy: baseCard({
    cardId: "test-energy",
    name: "Test Energy",
    cardType: CARD_TYPES.ENERGY,
    energyType: "COLORLESS",
    isBasicEnergy: true
  }),
  draw3Supporter: baseCard({
    cardId: "draw3-supporter",
    name: "Draw3 Supporter",
    cardType: CARD_TYPES.TRAINER,
    trainerSubtype: TRAINER_SUBTYPES.SUPPORTER,
    effectId: "DRAW_3"
  }),
  searchBasicToHandItem: baseCard({
    cardId: "search-basic-to-hand-item",
    name: "SearchBasicToHand Item",
    cardType: CARD_TYPES.TRAINER,
    trainerSubtype: TRAINER_SUBTYPES.ITEM,
    effectId: "SEARCH_BASIC_TO_HAND"
  }),
  searchBasicToBenchItem: baseCard({
    cardId: "search-basic-to-bench-item",
    name: "SearchBasicToBench Item",
    cardType: CARD_TYPES.TRAINER,
    trainerSubtype: TRAINER_SUBTYPES.ITEM,
    effectId: "SEARCH_BASIC_TO_BENCH"
  }),
  switchItem: baseCard({
    cardId: "switch-item",
    name: "Switch Item",
    cardType: CARD_TYPES.TRAINER,
    trainerSubtype: TRAINER_SUBTYPES.ITEM,
    effectId: "SWITCH_ACTIVE"
  }),
  draw2Item: baseCard({
    cardId: "draw2-item",
    name: "Draw2 Item",
    cardType: CARD_TYPES.TRAINER,
    trainerSubtype: TRAINER_SUBTYPES.ITEM,
    effectId: "DRAW_2"
  }),
  heal30Item: baseCard({
    cardId: "heal30-item",
    name: "Heal30 Item",
    cardType: CARD_TYPES.TRAINER,
    trainerSubtype: TRAINER_SUBTYPES.ITEM,
    effectId: "HEAL_30"
  }),
  tool: baseCard({
    cardId: "tool-placeholder",
    name: "Tool Placeholder",
    cardType: CARD_TYPES.TRAINER,
    trainerSubtype: TRAINER_SUBTYPES.TOOL,
    effectId: "TOOL_PLACEHOLDER"
  }),
  stadium: baseCard({
    cardId: "stadium-placeholder",
    name: "Stadium Placeholder",
    cardType: CARD_TYPES.TRAINER,
    trainerSubtype: TRAINER_SUBTYPES.STADIUM,
    effectId: "STADIUM_PLACEHOLDER"
  })
};

export function makeCard(template, suffix) {
  return {
    ...template,
    instanceId: `${template.cardId}#${suffix}`
  };
}

export function makeDeck(entries, deckId = "deck") {
  const cards = [];
  let n = 1;
  for (const [template, count] of entries) {
    for (let i = 0; i < count; i += 1) {
      cards.push(makeCard(template, `${deckId}-${n}`));
      n += 1;
    }
  }
  return cards;
}

export function simpleAggroDeck(deckId = "simple-aggro") {
  return makeDeck([
    [testCardTemplates.basic60, 14],
    [testCardTemplates.basic90, 8],
    [testCardTemplates.stage1, 8],
    [testCardTemplates.energy, 20],
    [testCardTemplates.draw3Supporter, 4],
    [testCardTemplates.draw2Item, 3],
    [testCardTemplates.switchItem, 1],
    [testCardTemplates.heal30Item, 1],
    [testCardTemplates.searchBasicToBenchItem, 1]
  ], deckId);
}

export function simpleSetupDeck(deckId = "simple-setup") {
  return makeDeck([
    [testCardTemplates.basic60, 18],
    [testCardTemplates.basic90, 6],
    [testCardTemplates.stage1, 6],
    [testCardTemplates.energy, 18],
    [testCardTemplates.draw3Supporter, 4],
    [testCardTemplates.searchBasicToHandItem, 3],
    [testCardTemplates.searchBasicToBenchItem, 3],
    [testCardTemplates.tool, 1],
    [testCardTemplates.stadium, 1]
  ], deckId);
}

export function noBasicInvalidDeck(deckId = "no-basic") {
  return makeDeck([
    [testCardTemplates.stage1, 12],
    [testCardTemplates.energy, 42],
    [testCardTemplates.draw2Item, 6]
  ], deckId);
}

export function lowBasicMulliganDeck(deckId = "low-basic") {
  return makeDeck([
    [testCardTemplates.basic60, 1],
    [testCardTemplates.stage1, 10],
    [testCardTemplates.energy, 45],
    [testCardTemplates.draw2Item, 4]
  ], deckId);
}

export function simultaneousKnockoutDeck(deckId = "simul-ko") {
  return makeDeck([
    [testCardTemplates.basic30, 16],
    [testCardTemplates.energy, 38],
    [testCardTemplates.draw2Item, 6]
  ], deckId);
}

export function deckOutTestDeck(deckId = "deck-out") {
  return makeDeck([
    [testCardTemplates.basic60, 20],
    [testCardTemplates.energy, 20],
    [testCardTemplates.draw2Item, 20]
  ], deckId);
}
