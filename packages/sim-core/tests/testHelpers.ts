import {
  applyAction,
  createInitialGame,
  getLegalActions,
  simpleAggroDeck,
  simpleSetupDeck
} from "../src/index.ts";

export function newGame(seed = "test-seed", options = {}) {
  return createInitialGame(
    options.deckA || simpleSetupDeck(`${seed}-A`),
    options.deckB || simpleAggroDeck(`${seed}-B`),
    seed,
    { startingPlayerId: options.startingPlayerId || "P1", playerTypes: options.playerTypes || { P1: "human", P2: "ai" } }
  );
}

export function takeAction(state, type, playerId = state.currentPlayerId, predicate = null) {
  const legal = getLegalActions(state, playerId);
  const action = legal.find((candidate) => candidate.type === type && (!predicate || predicate(candidate)));
  if (!action) throw new Error(`No legal ${type} for ${playerId} in ${state.phase}`);
  return applyAction(state, action);
}

export function autoSetup(state, benchOne = false) {
  let next = state;
  const benched = { P1: false, P2: false };
  for (let i = 0; i < 80 && next.phase !== "MAIN" && next.phase !== "GAME_OVER"; i += 1) {
    if (next.phase === "SETUP_CHOOSE_ACTIVE") {
      next = takeAction(next, "CHOOSE_ACTIVE");
    } else if (next.phase === "SETUP_CHOOSE_BENCH") {
      const legal = getLegalActions(next, next.currentPlayerId);
      const bench = legal.find((action) => action.type === "PLAY_BASIC_TO_BENCH");
      if (benchOne && bench && !benched[next.currentPlayerId]) {
        benched[next.currentPlayerId] = true;
        next = applyAction(next, bench);
      } else {
        next = takeAction(next, "FINISH_SETUP_BENCH");
      }
    } else if (next.phase === "SETUP_MULLIGAN_BONUS_DRAW") {
      const legal = getLegalActions(next, next.currentPlayerId);
      const max = [...legal].sort((a, b) => b.payload.count - a.payload.count)[0];
      next = applyAction(next, max);
    } else if (next.phase === "BETWEEN_TURNS_CHECKUP") {
      next = takeAction(next, "END_TURN");
    } else {
      break;
    }
  }
  return next;
}

export function attachEnergyFromDeckToActive(state, playerId) {
  const player = state.players[playerId];
  const index = player.deck.findIndex((card) => card.cardType === "ENERGY");
  if (index < 0) throw new Error("No Energy in deck.");
  player.active.attachedEnergy.push(player.deck.splice(index, 1)[0]);
  return state;
}

export function putCardInHandFromDeck(state, playerId, predicate) {
  const player = state.players[playerId];
  const index = player.deck.findIndex(predicate);
  if (index < 0) throw new Error("No matching card in deck.");
  player.hand.push(player.deck.splice(index, 1)[0]);
  return state;
}
