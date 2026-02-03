export function nextPhase(match) {
  const order = ["draw", "mana", "main", "combat", "end"];
  const idx = order.indexOf(match.phase);

  if (idx < order.length - 1) {
    match.phase = order[idx + 1];
    const activePlayer = match.players[match.turn];
    if (match.phase === "mana") {
      activePlayer.manaSacrificedThisPhase = false;
    }
    if (match.phase === "main") {
      activePlayer.maxCardsPlayableThisMain = activePlayer.mana;
      activePlayer.cardsPlayedThisMainPhase = 0;
    }
  } else {
    match.phase = "draw";
    match.turn = match.turn === "p1" ? "p2" : "p1";
    match.turnCount++;
    const activePlayer = match.players[match.turn];
    if (activePlayer.deck.length > 0) {
      activePlayer.hand.push(activePlayer.deck.shift());
    }
  }
}
