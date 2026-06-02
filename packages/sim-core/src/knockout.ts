import { clearOnLeaveActive } from "./card.ts";
import { makePrompt } from "./prompts.ts";
import { startTurn } from "./setup.ts";
import { PHASES, PROMPT_TYPES, opponentOf } from "./types.ts";
import { checkTerminal } from "./terminal.ts";

function discardPokemon(player, pokemon) {
  player.discard.push(...pokemon.evolutionStack);
  player.discard.push(...pokemon.attachedEnergy);
  player.discard.push(...pokemon.attachedCards);
  if (pokemon.tool) player.discard.push(pokemon.tool);
}

function takePrizes(state, takingPlayerId, count) {
  const player = state.players[takingPlayerId];
  const taken = player.prizes.splice(0, Math.min(count, player.prizes.length));
  player.hand.push(...taken);
  return taken;
}

function orderReplacementQueue(state, queue) {
  const priority = state.setupState.afterReplacement?.nextPlayerId || opponentOf(state.currentPlayerId);
  return queue.sort((a, b) => {
    if (a === priority) return -1;
    if (b === priority) return 1;
    return a.localeCompare(b);
  });
}

export function resolveKnockouts(state, sourcePlayerId = null) {
  const activeKOs = [];
  const benchKOs = [];
  for (const playerId of ["P1", "P2"]) {
    const player = state.players[playerId];
    if (player.active && player.active.damage >= player.active.card.hp) activeKOs.push(playerId);
    player.bench.forEach((pokemon, index) => {
      if (pokemon.damage >= pokemon.card.hp) benchKOs.push({ playerId, index, pokemon });
    });
  }

  for (const entry of [...benchKOs].sort((a, b) => b.index - a.index)) {
    const player = state.players[entry.playerId];
    const pokemon = player.bench.splice(entry.index, 1)[0];
    discardPokemon(player, pokemon);
    const takingPlayerId = sourcePlayerId && sourcePlayerId !== entry.playerId ? sourcePlayerId : opponentOf(entry.playerId);
    takePrizes(state, takingPlayerId, pokemon.card.prizeCardsOnKO || 1);
  }

  const replacementQueue = [];
  for (const playerId of activeKOs) {
    const player = state.players[playerId];
    const pokemon = player.active;
    player.active = null;
    discardPokemon(player, pokemon);
    const takingPlayerId = sourcePlayerId && sourcePlayerId !== playerId ? sourcePlayerId : opponentOf(playerId);
    takePrizes(state, takingPlayerId, pokemon.card.prizeCardsOnKO || 1);
    if (player.bench.length > 0) replacementQueue.push(playerId);
  }

  checkTerminal(state);
  if (state.phase === PHASES.GAME_OVER) return state;

  if (replacementQueue.length > 0) {
    state.setupState.replaceActiveQueue = orderReplacementQueue(state, replacementQueue);
    const playerId = state.setupState.replaceActiveQueue[0];
    state.currentPlayerId = playerId;
    state.phase = PHASES.REPLACE_ACTIVE_AFTER_KO;
    state.pendingPrompt = makePrompt({
      playerId,
      promptType: PROMPT_TYPES.CHOOSE_ACTIVE_FROM_BENCH,
      message: "Choose a new Active Pokémon.",
      min: 1,
      max: 1,
      validChoices: state.players[playerId].bench.map((pokemon, index) => ({
        index,
        instanceId: pokemon.instanceId,
        name: pokemon.card.name,
        hp: pokemon.card.hp,
        damage: pokemon.damage
      })),
      privateToPlayer: false
    });
  }
  return state;
}

export function chooseNewActiveAfterKO(state, playerId, benchInstanceId) {
  const player = state.players[playerId];
  const index = player.bench.findIndex((pokemon) => pokemon.instanceId === benchInstanceId);
  if (index < 0) throw new Error("Chosen replacement must be on Bench.");
  const chosen = player.bench.splice(index, 1)[0];
  player.active = clearOnLeaveActive(chosen);
  player.active.movedToActiveThisTurn = true;
  state.pendingPrompt = null;
  state.setupState.replaceActiveQueue.shift();
  if (state.setupState.replaceActiveQueue.length > 0) {
    const nextPlayerId = state.setupState.replaceActiveQueue[0];
    state.currentPlayerId = nextPlayerId;
    state.pendingPrompt = makePrompt({
      playerId: nextPlayerId,
      promptType: PROMPT_TYPES.CHOOSE_ACTIVE_FROM_BENCH,
      message: "Choose a new Active Pokémon.",
      min: 1,
      max: 1,
      validChoices: state.players[nextPlayerId].bench.map((pokemon, nextIndex) => ({
        index: nextIndex,
        instanceId: pokemon.instanceId,
        name: pokemon.card.name,
        hp: pokemon.card.hp,
        damage: pokemon.damage
      })),
      privateToPlayer: false
    });
    return state;
  }
  const after = state.setupState.afterReplacement;
  state.setupState.afterReplacement = null;
  if (after?.phase === PHASES.BETWEEN_TURNS_CHECKUP) {
    state.currentPlayerId = after.currentPlayerId;
    state.phase = PHASES.BETWEEN_TURNS_CHECKUP;
  } else if (after?.phase === PHASES.TURN_START) {
    startTurn(state, after.nextPlayerId);
  } else if (after?.phase) {
    state.currentPlayerId = after.currentPlayerId || state.currentPlayerId;
    state.phase = after.phase;
  } else {
    state.phase = PHASES.MAIN;
  }
  return state;
}
