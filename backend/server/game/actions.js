import { passPriority, resolveStack } from "./stack.js"
import { drawTurn, getOpponent } from "../utils.js"
import { PHASES } from "./phases.js"

export function playCard(game, player, cardId, targets) {
  if (game.phase !== "MAIN") return
  if (game.priority !== player) return
  if (!game.hands[player].includes(cardId)) return

  game.hands[player] = game.hands[player].filter(c => c !== cardId)
  if (game.passedThisRound) game.passedThisRound.clear()
  game.stack.push({
    type: "CARD",
    cardId,
    controller: player,
    targets
  })

  passPriority(game)
}

export function pass(game, player) {
  if (game.phase !== "MAIN") return
  if (game.priority !== player) return

  game.passedThisRound.add(player)
  passPriority(game)

  // se stack vuoto e nessuno ha priorità → avanti fase
  if (game.stack.length === 0 && game.priority === null) {
    nextPhase(game)
  }
}

// avanza fase
export function nextPhase(game) {
  if (game.stack.length > 0) return

  const i = PHASES.indexOf(game.phase)
  const nextIndex = (i + 1) % PHASES.length
  game.phase = PHASES[nextIndex]

  if (nextIndex === 0) {
    game.turn = getOpponent(game, game.turn)
  }
if (game.phase === "UNTAP") {
    game.priority = null
  }
  if (game.phase === "DRAW") {
    drawTurn(game, game.turn)
    game.priority = game.turn
  }

  if (game.phase === "MAIN") {
    game.priority = game.turn
  }

  if (game.phase === "COMBAT") {
    game.priority = null
  }

  if (game.phase === "END") {
    game.priority = null
  }
}

// termina il turno
export function endTurn(game) {
  const current = game.turn
  const other = game.players.find(p => p !== current)
  game.turn = other
  game.phase = "UNTAP"
  game.priority = other
  drawTurn(game, other)
  
}
