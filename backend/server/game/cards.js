import { getOpponent } from "../utils.js"

export const CARDS = {
  fireball: {
    effect: (game, player, targets) => {
      const enemy = targets[0] ?? getOpponent(game, player)
      game.shields[enemy] -= 1
    }
  },

  counterspell: {
    effect: (game) => {
      game.stack.pop()
    }
  }
}
