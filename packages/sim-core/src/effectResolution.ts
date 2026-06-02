export const effectResolutionPrinciples = [
  "Card text can override base rules when explicitly modeled.",
  "Cannot effects take priority over can effects.",
  "If an effect is partially impossible, execute the legal portion unless the text requires all-or-nothing.",
  "For 'do A, then do B', B only resolves if at least part of A resolved.",
  "'Choose N' requires N where possible; 'up to N' allows 0 through N.",
  "A Trainer or Ability cannot be used if it can be known in advance to produce no game-state change.",
  "'If you like' means the acting player may decline that part.",
  "Placing damage counters is distinct from dealing attack damage.",
  "Switch is not Retreat.",
  "Playing a Basic from hand to Bench is a different event from putting one from deck or prizes.",
  "From-hand events preserve source information."
];

export function canEffectProduceChange(state, playerId, effectId) {
  const player = state.players[playerId];
  if (effectId === "DRAW_3" || effectId === "DRAW_2") return player.deck.length > 0;
  if (effectId === "SEARCH_BASIC_TO_HAND") return player.deck.some((card) => card.cardType === "POKEMON" && card.pokemonStage === "BASIC");
  if (effectId === "SEARCH_BASIC_TO_BENCH") return player.bench.length < 5 && player.deck.some((card) => card.cardType === "POKEMON" && card.pokemonStage === "BASIC");
  if (effectId === "SWITCH_ACTIVE") return player.active && player.bench.length > 0;
  if (effectId === "HEAL_30") return [player.active, ...player.bench].filter(Boolean).some((pokemon) => pokemon.damage > 0);
  return true;
}
