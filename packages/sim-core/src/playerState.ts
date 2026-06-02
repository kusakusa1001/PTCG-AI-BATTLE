export function createPlayerState(playerId, playerType, deck) {
  return {
    playerId,
    playerType,
    deck,
    hand: [],
    prizes: [],
    discard: [],
    active: null,
    bench: [],
    lostZone: [],
    mulliganCount: 0,
    supporterUsedThisTurn: false,
    energyAttachedThisTurn: false,
    retreatedThisTurn: false,
    stadiumPlayedThisTurn: false,
    hasDrawnForTurn: false,
    firstTurnCompleted: false,
    turnFlags: {},
    revealedCardsMemory: []
  };
}
