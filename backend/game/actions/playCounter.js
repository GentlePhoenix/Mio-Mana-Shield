/**
 * Gioca una carta Counter sullo stack: la aggiunge in cima e passa la prioritÃ  al giocatore
 * la cui carta Ã¨ ora "sotto" (puÃ² confermare la risoluzione o giocare un altro counter).
 * - Giocatore di turno (main phase attiva): paga con il mana normale (mana pool).
 * - Giocatore non di turno (main phase avversaria): paga con il suomana rimanente. 
 */
export function playCounter(match, playerKey, instanceId) {
  if (!match.stack || match.stack.length === 0) {
    throw new Error("Non c'Ã¨ nulla sullo stack da controbattere");
  }

  if (match.stackPriority !== playerKey) {
    throw new Error("Non hai la prioritÃ : tocca all'avversario rispondere o passare");
  }

  if (match.turn === playerKey) {
    throw new Error("Puoi usare un Counter solo nel turno dell'avversario");
  }

  if (match.phase !== "main") {
    throw new Error("Si puÃ² controbattere solo durante la main phase");
  }

  const player = match.players[playerKey];
  const card = player.hand.find(c => c.instanceId === instanceId);
  if (!card) {
    throw new Error("Carta non in mano");
  }

  if ((card.type || "").toLowerCase() !== "counters") {
    throw new Error("Solo carte Counter possono controbattere");
  }

  const topItem = match.stack[match.stack.length - 1];
  if (!topItem || topItem.playerKey === playerKey) {
    throw new Error("Puoi controbattere solo una carta giocata dall'avversario");
  }

  const cost = 1; // un counter costa 1 mana
  const isActivePlayer = match.turn === playerKey;

  if (isActivePlayer) {
    const mana = player.mana ?? 0;
    if (mana < cost) {
      throw new Error("Mana insufficiente per il Counter");
    }
    player.mana = mana - cost;
  } else {
    const enemyMana = player.enemyMana ?? 0;
    if (enemyMana < cost) {
      throw new Error("Mana disponibile insufficiente per il Counter (serve mana accumulato passando dalla main)");
    }
    player.enemyMana = enemyMana - cost;
  }

  player.hand = player.hand.filter(c => c.instanceId !== instanceId);

  // Aggiungi il Counter in cima allo stack (non risolvere subito)
  match.stack.push({ card, playerKey, isCounter: true });

  // PrioritÃ  passa al giocatore la cui carta Ã¨ ora "minacciata" (quella sotto in stack)
  const previousTop = match.stack[match.stack.length - 2];
  match.stackPriority = previousTop.playerKey;
}

