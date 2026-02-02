export function getOpponent(game, player) {
  return game.players.find(p => p !== player)
}

export const STARTING_HAND_SIZE = 5;

export function shuffle(deck) {
  return [...deck].sort(() => Math.random() - 0.5)
}

export function createDeck() {
  return ["fireball", "fireball", "counterspell"]
}

export function sendGameState(io, game) {
  game.players.forEach(p => {
    io.to(p).emit("gameState", {
      gameId: game.id,
      hand: game.hands[p],
      battlefield: game.battlefield[p],
      shields: game.shields,
      phase: game.phase,
      priority: game.priority === p,
      stackSize: game.stack.length
    })
  })
}

export function draw(game, player, amount = 1) {
  for (let i = 0; i < amount; i++) {
    if (game.decks[player].length === 0) return

    const card = game.decks[player].pop()
    game.hands[player].push(card)
  }
}
