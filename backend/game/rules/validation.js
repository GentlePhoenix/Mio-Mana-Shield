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

  if (card.cost !== undefined && card.cost > player.mana) {
    throw new Error("Not enough mana");
  }

  const maxPlays = player.maxCardsPlayableThisMain ?? player.mana;
  if ((player.cardsPlayedThisMainPhase ?? 0) >= maxPlays) {
    throw new Error("Max cards playable this main phase reached (limit = your mana level)");
  }

  return card;
}
