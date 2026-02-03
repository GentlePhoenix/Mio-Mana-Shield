export function nextPhase(match) {
  const order = ["draw", "mana", "main", "combat", "end"];
  const idx = order.indexOf(match.phase);

  if (idx < order.length - 1) {
    match.phase = order[idx + 1];
  } else {
    match.phase = "draw";
    match.turn = match.turn === "p1" ? "p2" : "p1";
    match.turnCount++;
  }
}
