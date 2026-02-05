import fs from "fs";
import { createMatch, initMatch } from "../game/match.factory.js";
import { loadDeckById } from "../game/deck.loader.js";
import { getPlayerView } from "../game/view/playerView.js";
import { matches } from "../game/matches.store.js";

const queue = [];

/** Legge l'utente dal db e valida deckId: deve essere "1" o in user.unlockedDecks. Ritorna deckId validato. */
function validateDeckId(dbPath, userId, clientDeckId) {
  const fallback = "1";
  const requested = clientDeckId != null ? String(clientDeckId).trim() : fallback;
  if (requested === "1") return "1";
  if (!dbPath || !userId) return fallback;
  let db;
  try {
    db = JSON.parse(fs.readFileSync(dbPath, "utf-8"));
  } catch {
    return fallback;
  }
  const user = (db.users || []).find((u) => String(u.id) === String(userId));
  const unlocked = Array.isArray(user?.unlockedDecks) ? user.unlockedDecks.map((id) => String(id)) : [];
  return unlocked.includes(requested) ? requested : fallback;
}

export default function registerMatchmaking(io, socket, options = {}) {
  const { dbPath } = options;

  socket.on("findMatch", (payload) => {
    // Supporta sia { user, deckId } sia il vecchio formato con solo user
    const user = payload && typeof payload === "object" && "user" in payload ? payload.user : payload;
    const clientDeckId = payload && typeof payload === "object" ? payload.deckId : undefined;
    const u = user || {};
    // SECURITY: Deck id validated server-side against user's unlockedDecks from db.
    queue.push({ socket, user: u, deckId: clientDeckId });

    if (queue.length >= 2) {
      const p1 = queue.shift();
      const p2 = queue.shift();

      const p1DeckId = validateDeckId(dbPath, p1.user?.id ?? p1.user?.userId, p1.deckId);
      const p2DeckId = validateDeckId(dbPath, p2.user?.id ?? p2.user?.userId, p2.deckId);
      const deckTemplateP1 = loadDeckById(dbPath, p1DeckId);
      const deckTemplateP2 = loadDeckById(dbPath, p2DeckId);

      const match = createMatch(p1, p2);
      initMatch(match, deckTemplateP1, deckTemplateP2);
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
