import { resolveStackTop, setStackPriorityAfterResolve } from "./playCard.js";

/**
 * Il giocatore con la priorità passa: si risolve l'elemento in cima allo stack
 * (spell/creatura effetto, oppure counter+bersaglio che vanno al cimitero).
 * Dopo la risoluzione la priorità va al giocatore di turno se lo stack non è vuoto.
 */
export function resolveStack(match, playerKey) {
  if (!match.stack || match.stack.length === 0) {
    throw new Error("Lo stack è vuoto");
  }

  if (match.stackPriority !== playerKey) {
    throw new Error("Solo il giocatore con la priorità può passare per far risolvere lo stack");
  }

  resolveStackTop(match);
  setStackPriorityAfterResolve(match);
}
