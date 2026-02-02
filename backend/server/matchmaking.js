import { Game } from "./game/Game.js"
import { playCard, pass, nextPhase, endTurn } from "./game/actions.js"
import { drawTurn, STARTING_HAND_SIZE, sendGameState } from "./utils.js"
import crypto from "crypto"

let waiting = null
const games = {}

export function handleConnection(io, socket) {

  console.log("Nuova connessione:", socket.id)

  // Matchmaking 1v1
  if (waiting) {
    const gameId = crypto.randomUUID()
    const game = new Game(gameId, waiting.id, socket.id)
    games[gameId] = game

    // pesca iniziale
    for (const p of game.players) {
      for (let i = 0; i < STARTING_HAND_SIZE; i++) {
        drawTurn(game, p)
      }
    }

    // fai join alle stanze
    waiting.join(gameId)
    socket.join(gameId)

    // invia gameId ai client
    io.to(gameId).emit("gameStart", { gameId })

    // invia stato iniziale
    sendGameState(io, game)

    waiting = null
  } else {
    waiting = socket
    socket.emit("waiting", { msg: "In attesa di un avversario..." })
  }

  // ===== EVENTI SOCKET =====

  socket.on("playCard", data => {
    const game = games[data.gameId]
    if (!game) {
      console.log("playCard: partita inesistente", data.gameId)
      return
    }

    playCard(game, socket.id, data.cardId, data.targets)
    sendGameState(io, game)
  })

  socket.on("pass", data => {
    const game = games[data.gameId]
    if (!game) {
      console.log("pass: partita inesistente", data.gameId)
      return
    }

    pass(game, socket.id)
    sendGameState(io, game)
  })

  socket.on("nextPhase", data => {
    const game = games[data.gameId]
    if (!game) {
      console.log("nextPhase: partita inesistente", data.gameId)
      return
    }

    nextPhase(game)
    sendGameState(io, game)
  })

  socket.on("endTurn", data => {
    const game = games[data.gameId]
    if (!game) {
      console.log("endTurn: partita inesistente", data.gameId)
      return
    }

    endTurn(game)
    sendGameState(io, game)
  })

  // Optional: gestisci disconnessione
  socket.on("disconnect", () => {
    console.log("Disconnesso:", socket.id)

    // se era in attesa
    if (waiting && waiting.id === socket.id) waiting = null

    // se era in partita → puoi decidere cosa fare
  })
}
