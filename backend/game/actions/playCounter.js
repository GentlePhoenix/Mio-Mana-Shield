/**
 * Gioca una carta Counter sullo stack: la aggiunge in cima e passa la priorità al giocatore
 * la cui carta è ora "sotto" (può confermare la risoluzione o giocare un altro counter).
 * Solo se il giocatore ha la priorità (stackPriority) e floatingMana >= costo del Counter.
 */
export function playCounter(match, playerKey, instanceId) {
  if (!match.stack || match.stack.length === 0) {
    throw new Error("Non c'è nulla sullo stack da controbattere");
  }

  if (match.stackPriority !== playerKey) {
    throw new Error("Non hai la priorità: tocca all'avversario rispondere o passare");
  }

  if (match.phase !== "main") {
    throw new Error("Si può controbattere solo durante la main phase");
  }

  const player = match.players[playerKey];
  const card = player.hand.find(c => c.instanceId === instanceId);
  if (!card) {
    throw new Error("Carta non in mano");
  }

  if ((card.type || "").toLowerCase() !== "counters") {
    throw new Error("Solo carte Counter possono controbattere");
  }

  const cost = card.cost ?? 1;
  const floating = player.floatingMana ?? 0;
  if (floating < cost) {
    throw new Error("Mana disponibile insufficiente per il Counter (serve mana accumulato passando dalla main)");
  }

  player.floatingMana = floating - cost;
  player.hand = player.hand.filter(c => c.instanceId !== instanceId);

  // Aggiungi il Counter in cima allo stack (non risolvere subito)
  match.stack.push({ card, playerKey, isCounter: true });

  // Priorità passa al giocatore la cui carta è ora "minacciata" (quella sotto in stack)
  const previousTop = match.stack[match.stack.length - 2];
  match.stackPriority = previousTop.playerKey;
}
