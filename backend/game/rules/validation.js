export function validatePlayCard(match, playerKey, instanceId) {
  const player = match.players[playerKey];

  if (match.status !== "running") {
    throw new Error("Match not running");
  }

  if (match.turn !== playerKey) {
    throw new Error("Not your turn");
  }

  if (match.phase !== "main") {
    throw new Error("You can only play cards in main phase");
  }

  const card = player.hand.find(c => c.instanceId === instanceId);
  if (!card) {
    throw new Error("Card not in hand");
  }

  const cost = 1; // giocare una carta costa 1 mana
  if ((player.mana ?? 0) < cost) {
    throw new Error("Mana insufficiente (giocare una carta costa 1 mana)");
  }

  return card;
}

