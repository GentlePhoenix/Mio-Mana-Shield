export function getPlayerView(match, playerKey) {
  const enemyKey = playerKey === "p1" ? "p2" : "p1";
  const you = match.players[playerKey];
  const enemy = match.players[enemyKey];

  let pendingBrokenShield = null;
  if (match.pendingBrokenShield && match.pendingBrokenShield.defenderKey === playerKey) {
    const card = match.pendingBrokenShield.card;
    const playableTypes = ["single-removals", "double-removals", "board-wipes", "cards-draw"];
    pendingBrokenShield = {
      card,
      canPlayForFree: card && playableTypes.includes(card.type)
    };
  }

  return {
    matchId: match.id,
    you: {
      ...you,
      youAre: playerKey,
      deckCount: you.deck.length,
      maxCardsPlayableThisMain: you.maxCardsPlayableThisMain ?? 0,
      cardsPlayedThisMainPhase: you.cardsPlayedThisMainPhase ?? 0,
      pendingBrokenShield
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
