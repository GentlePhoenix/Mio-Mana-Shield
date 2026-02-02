import { Game } from "./game/Game.js"
import { playCard, pass } from "./game/actions.js"
import { sendGameState } from "./utils.js"
import { draw, STARTING_HAND_SIZE } from "./utils.js"


let waiting = null
const games = {}

export function handleConnection(io, socket) {

    if (waiting) {
        const gameId = crypto.randomUUID()
        const game = new Game(gameId, waiting.id, socket.id)
        for (const p of game.players) {
            draw(game, p, STARTING_HAND_SIZE)
        }

        games[gameId] = game

        waiting.join(gameId)
        socket.join(gameId)

        sendGameState(io, game)
        waiting = null
    } else {
        waiting = socket
    }

    socket.on("playCard", data => {
        const game = games[data?.gameId]
        if (!game) return
        playCard(game, socket.id, data.cardId, data.targets)
        sendGameState(io, game)
    })

    socket.on("pass", data => {
        const game = games[data?.gameId]
        if (!game) return
        pass(game, socket.id)
        sendGameState(io, game)
    })
}
