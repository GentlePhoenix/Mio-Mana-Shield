import { resolveStackTop, setStackPriorityAfterResolve } from "./playCard.js";

/**
 * Il giocatore con la prioritÃ  passa: si risolve l'elemento in cima allo stack
 * (spell/creatura effetto, oppure counter+bersaglio che vanno al cimitero).
 * Dopo la risoluzione la prioritÃ  va al giocatore di turno se lo stack non Ã¨ vuoto.
 */
export function resolveStack(match, playerKey) {
  if (!match.stack || match.stack.length === 0) {
    throw new Error("Lo stack Ã¨ vuoto");
  }

  if (match.stackPriority !== playerKey) {
    throw new Error("Solo il giocatore con la prioritÃ  puÃ² passare per far risolvere lo stack");
  }

  resolveStackTop(match);
  setStackPriorityAfterResolve(match);
}

