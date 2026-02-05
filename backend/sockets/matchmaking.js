import { createMatch, initMatch } from "../game/match.factory.js";
import { loadDefaultDeck } from "../game/deck.loader.js";
import { getPlayerView } from "../game/view/playerView.js";
import { matches } from "../game/matches.store.js";

const queue = [];

export default function registerMatchmaking(io, socket, options = {}) {
  const { dbPath } = options;

  socket.on("findMatch", user => {
    // SECURITY: Do not trust the client-provided `user` object.
    // Use an authenticated identity from the socket session/token instead.
    queue.push({ socket, user });

    if (queue.length >= 2) {
      const p1 = queue.shift();
      const p2 = queue.shift();

      // SECURITY: Deck selection should be determined/validated server-side
      // (never accept a client-provided deck list).
      const deckTemplate = loadDefaultDeck(dbPath);

      const match = createMatch(p1, p2);
      initMatch(match, deckTemplate);
      matches.set(match.id, match);

      p1.socket.join(match.roomId);
      p2.socket.join(match.roomId);

      io.to(match.roomId).emit("matchFound", match.id);

      // Invia subito lo stato iniziale a entrambi così la partita parte
      try {
        const stateP1 = getPlayerView(match, "p1");
        const stateP2 = getPlayerView(match, "p2");
        io.to(match.players.p1.socketId).emit("matchState", stateP1);
        io.to(match.players.p2.socketId).emit("matchState", stateP2);
      } catch (err) {
        console.error("matchmaking: getPlayerView or emit failed", err);
        io.to(match.players.p1.socketId).emit("error", { message: "Failed to start match." });
        io.to(match.players.p2.socketId).emit("error", { message: "Failed to start match." });
        matches.delete(match.id);
      }
    }
  });
}
