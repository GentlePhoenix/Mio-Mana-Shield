export function nextPhase(match) {
  const order = ["draw", "mana", "main", "combat", "end"];
  const idx = order.indexOf(match.phase);

  if (idx < order.length - 1) {
    const activePlayer = match.players[match.turn];
    // Passando dalla main senza spendere tutto il mana: accumula come "floating" per controbattere nel turno avversario
    if (match.phase === "main") {
      activePlayer.floatingMana = activePlayer.mana ?? 0;
    }
    match.phase = order[idx + 1];
    if (match.phase === "mana") {
      activePlayer.manaSacrificedThisPhase = false;
    }
    if (match.phase === "main") {
      activePlayer.maxCardsPlayableThisMain = activePlayer.mana;
      activePlayer.cardsPlayedThisMainPhase = 0;
    }
  } else {
    // Fine fase "end": passa il turno, pesca automaticamente
    // e vai direttamente alla mana phase del nuovo giocatore.
    match.turn = match.turn === "p1" ? "p2" : "p1";
    match.turnCount++;
    const activePlayer = match.players[match.turn];
    // All'inizio del proprio turno il mana accumulato si azzera
    activePlayer.floatingMana = 0;
    // Nuovo turno: STAPpa le creature e rimuove la summoning sickness
    (activePlayer.field ?? []).forEach(c => {
      c.tapped = false;
      c.summoningSickness = false;
    });
    // Pesca automatica all'inizio del turno
    if (activePlayer.deck.length > 0) {
      activePlayer.hand.push(activePlayer.deck.shift());
    }
    // Il nuovo turno inizia già in mana phase (niente fase draw "intermedia")
    match.phase = "mana";
    activePlayer.manaSacrificedThisPhase = false;
  }
}
