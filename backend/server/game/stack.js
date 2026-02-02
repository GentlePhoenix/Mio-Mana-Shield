import { CARDS } from "./cards.js"
import { getOpponent } from "../utils.js"

export function passPriority(game) {
  const other = getOpponent(game, game.priority)
  game.priority = other

  // Quando la priority torna al giocatore di turno, entrambi hanno passato → risolvi lo stack
  if (game.priority === game.turn) {
    resolveStack(game)
  }
}

export function resolveStack(game) {
  while (game.stack.length > 0) {
    const action = game.stack.pop()

    if (action.type === "CARD") {
      CARDS[action.cardId].effect(
        game,
        action.controller,
        action.targets
      )
    }
  }

  game.priority = game.turn
}
