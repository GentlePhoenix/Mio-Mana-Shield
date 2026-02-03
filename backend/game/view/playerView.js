export function getPlayerView(match, playerKey) {
  const enemy = playerKey === "p1" ? "p2" : "p1";

  return {
    matchId: match.id,
    you: match.players[playerKey],
    enemy: {
      life: match.players[enemy].life,
      field: match.players[enemy].field.length,
      hand: match.players[enemy].hand.length
    },
    phase: match.phase,
    turn: match.turn
  };
}
