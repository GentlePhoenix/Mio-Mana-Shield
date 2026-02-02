import { getOpponent } from "../utils.js"

export const CARDS = {
  fireball: {
    effect: (game, player, targets) => {
      const enemy = targets[0] ?? getOpponent(game, player)
      game.life[enemy] -= 3
      if (!game.log) game.log = []
      game.log.push(`${player} lancia Fireball su ${enemy}`)
    }
  },

  counterspell: {
    effect: (game) => {
      if (game.stack.length > 0) {
        const popped = game.stack.pop()
        game.log.push(`Counterspell annulla ${popped.cardId}`)
      }
    }
  }
}

