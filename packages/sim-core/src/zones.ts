export const ZONES = {
  DECK: "deck",
  HAND: "hand",
  ACTIVE: "active",
  BENCH: "bench",
  DISCARD: "discard",
  PRIZES: "prizes",
  LOST_ZONE: "lostZone"
};

export function removeFromZone(cards, instanceId) {
  const index = cards.findIndex((card) => card.instanceId === instanceId);
  if (index < 0) return null;
  return cards.splice(index, 1)[0];
}

export function findInPlay(player, instanceId) {
  if (player.active?.instanceId === instanceId) return { zone: "active", pokemon: player.active, index: null };
  const index = player.bench.findIndex((pokemon) => pokemon.instanceId === instanceId);
  if (index >= 0) return { zone: "bench", pokemon: player.bench[index], index };
  return null;
}

export function allInPlayRefs(player) {
  const refs = [];
  if (player.active) refs.push({ zone: "active", pokemon: player.active, index: null });
  player.bench.forEach((pokemon, index) => refs.push({ zone: "bench", pokemon, index }));
  return refs;
}
