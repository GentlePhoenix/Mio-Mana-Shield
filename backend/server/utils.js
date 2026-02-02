export const STARTING_HAND_SIZE = 5

export function getOpponent(game, player) {
  return game.players.find(p => p !== player)
}

export function shuffle(deck) {
  return [...deck].sort(() => Math.random() - 0.5)
}

export function createDeck() {
  return ["fireball", "fireball", "counterspell", "counterspell", "fireball", "counterspell", "fireball", "counterspell", "fireball", "counterspell", "fireball"]
}

// pesca singola carta
export function drawTurn(game, player) {
  if (game.decks[player].length === 0) return

  const card = game.decks[player].pop()
  game.hands[player].push(card)

  if (!game.log) game.log = []
  game.log.push(`${player} pesca ${card}`)
}

// invia lo stato solo delle informazioni consentite
export function sendGameState(io, game) {
  game.players.forEach(p => {
    io.to(p).emit("gameState", {
      gameId: game.id,
      hand: game.hands[p],
      battlefield: game.battlefield[p],
      life: game.life,
      phase: game.phase,
      priority: game.priority === p,
      stackSize: game.stack.length,
      log: game.log
    })
  })
}
