export function getPlayerView(match, playerKey) {
  const enemyKey = playerKey === "p1" ? "p2" : "p1";
  const you = match.players[playerKey];
  const enemy = match.players[enemyKey];

  return {
    matchId: match.id,
    you: {
      ...you,
      youAre: playerKey,
      deckCount: you.deck.length,
      maxCardsPlayableThisMain: you.maxCardsPlayableThisMain ?? 0,
      cardsPlayedThisMainPhase: you.cardsPlayedThisMainPhase ?? 0
    },
    enemy: {
      life: enemy.life,
      mana: enemy.mana,
      field: [...enemy.field],
      shields: [...enemy.shields],
      deckCount: enemy.deck.length,
      graveyardCount: enemy.graveyard.length,
      hand: Array(enemy.hand.length).fill({ hidden: true })
    },
    phase: match.phase,
    turn: match.turn
  };
}
