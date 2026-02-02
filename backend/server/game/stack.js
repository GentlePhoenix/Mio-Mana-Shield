import { CARDS } from "./cards.js"
import { getOpponent } from "../utils.js"

export function passPriority(game) {
  const other = getOpponent(game, game.priority)

  if (game.priority === other) {
    resolveStack(game)
  } else {
    game.priority = other
  }
}

export function resolveStack(game) {
  if (game.stack.length === 0) return

  const action = game.stack.pop()

  if (action.type === "CARD") {
    CARDS[action.cardId].effect(game, action.controller, action.targets)
  }

  // Dopo risoluzione, priorità torna al giocatore di turno
  game.priority = game.turn
}
