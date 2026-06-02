import { clone } from "./types.ts";

export function createRngState(seed) {
  let h = 2166136261 >>> 0;
  for (const ch of String(seed)) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return { seed: String(seed), value: h >>> 0, calls: 0 };
}

export function nextRng(rngState) {
  let t = (rngState.value + 0x6d2b79f5) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return {
    value,
    rngState: { seed: rngState.seed, value: t >>> 0, calls: (rngState.calls || 0) + 1 }
  };
}

export function randomInt(rngState, maxExclusive) {
  const next = nextRng(rngState);
  return {
    value: Math.floor(next.value * maxExclusive),
    rngState: next.rngState
  };
}

export function shuffleWithSeed(cards, rngState) {
  const shuffled = clone(cards);
  let state = clone(rngState);
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const roll = randomInt(state, i + 1);
    state = roll.rngState;
    const j = roll.value;
    const temp = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = temp;
  }
  return { cards: shuffled, rngState: state };
}
