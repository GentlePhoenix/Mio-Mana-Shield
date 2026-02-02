import { CARDS } from "./cards.js"
import { getOpponent } from "../utils.js"

export function passPriority(game) {
  const passer = game.priority
  const other = getOpponent(game, passer)

  if (game.stack.length > 0 && game.passedThisRound?.has(other)) {
    resolveStack(game)
    game.priority = game.turn
    game.passedThisRound.clear()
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

  game.priority = game.turn
  if (game.passedThisRound) game.passedThisRound.clear()
}
