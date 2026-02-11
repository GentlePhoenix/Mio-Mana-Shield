/**
 * In mana phase: sacrifice a card from hand only to gain +1 Mana-Level.
 * Every card in hand is selectable for mana.
 */
export function sacrificeCardForMana(match, playerKey, instanceId) {
  const player = match.players[playerKey];

  if (match.turn !== playerKey) {
    throw new Error("Not your turn");
  }

  if (match.phase !== "mana") {
    throw new Error("You can only sacrifice for mana in mana phase");
  }

  if (player.manaSacrificedThisPhase) {
    throw new Error("You can sacrifice at most one card per mana phase");
  }

  const index = player.hand.findIndex(c => c.instanceId === instanceId);
  if (index === -1) {
    throw new Error("Card not in hand");
  }

  const [card] = player.hand.splice(index, 1);
  player.graveyard.push(card);
  player.maxMana = (player.maxMana ?? 0) + 1;
  player.manaSacrificedThisPhase = true;
}

