/**
 * Segna la partita come finita se un giocatore si arrende
 * @param {object} match - stato della partita
 * @param {"p1" | "p2"} playerKey - chi si arrende
 */
export function surrender(match, playerKey) {
  const opponentKey = playerKey === "p1" ? "p2" : "p1";

  if (match.status !== "running") {
    throw new Error("Match not running");
  }

  match.winner = opponentKey;
  match.status = "finished";
}
