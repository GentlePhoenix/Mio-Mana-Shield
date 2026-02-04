/**
 * Gioca una carta Counter nel turno avversario, neutralizzando la carta in cima allo stack.
 * Solo se il giocatore ha floatingMana >= costo del Counter (mana accumulato passando dalla main senza spendere).
 */
export function playCounter(match, playerKey, instanceId) {
  if (!match.stack || match.stack.length === 0) {
    throw new Error("Non c'è nulla sullo stack da controbattere");
  }

  if (match.turn === playerKey) {
    throw new Error("Puoi controbattere solo nel turno avversario");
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

  // Paga dal floating mana
  player.floatingMana = floating - cost;
  player.hand = player.hand.filter(c => c.instanceId !== instanceId);

  // La carta controbattuta va al cimitero del giocatore che l'aveva giocata (senza risolvere)
  const item = match.stack.pop();
  const casterKey = item.playerKey;
  const caster = match.players[casterKey];
  item.card.zone = "graveyard";
  caster.graveyard.push(item.card);

  // La carta Counter va al cimitero di chi l'ha giocata
  card.zone = "graveyard";
  player.graveyard.push(card);
}
