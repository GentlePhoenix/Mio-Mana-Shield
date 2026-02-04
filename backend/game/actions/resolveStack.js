import { resolveStackTop } from "./playCard.js";

/**
 * L'avversario passa la priorità: si risolve la carta in cima allo stack.
 */
export function resolveStack(match, playerKey) {
  if (!match.stack || match.stack.length === 0) {
    throw new Error("Lo stack è vuoto");
  }

  if (match.turn === playerKey) {
    throw new Error("Solo l'avversario può passare la priorità per far risolvere lo stack");
  }

  resolveStackTop(match);
}
