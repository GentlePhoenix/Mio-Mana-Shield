import { passPriority } from "./stack.js"

export function playCard(game, player, cardId, targets) {
  if (game.finished) return
  if (game.priority !== player) return
  if (!game.hands[player].includes(cardId)) return

  game.hands[player] =
    game.hands[player].filter(c => c !== cardId)

  game.stack.push({
    type: "CARD",
    cardId,
    controller: player,
    targets
  })

  passPriority(game)
}

export function pass(game, player) {
  if (game.priority !== player) return
  passPriority(game)
}