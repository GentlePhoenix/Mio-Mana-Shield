import fs from "fs";
import { createMatch, initMatch } from "../game/match.factory.js";
import { loadDeckById } from "../game/deck.loader.js";
import { getPlayerView } from "../game/view/playerView.js";
import { matches } from "../game/matches.store.js";

const queue = [];
const lobbies = new Map();
let lobbyCounter = 1;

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

function createLobbyId() {
  const id = lobbyCounter++;
  return `l_${Date.now().toString(36)}_${id.toString(36)}`;
}

function createLobbyCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function toLobbyView(lobby) {
  return {
    id: lobby.id,
    hostUserId: lobby.hostUser?.id ?? lobby.hostUser?.userId ?? null,
    hostUsername: lobby.hostUser?.username || "Unknown",
    visibility: lobby.visibility,
    createdAt: lobby.createdAt,
    open: true
  };
}

function emitLobbies(io) {
  const list = Array.from(lobbies.values()).map(toLobbyView);
  io.emit("lobbiesUpdated", list);
}

function removeFromQueue(socketId) {
  for (let i = queue.length - 1; i >= 0; i--) {
    if (queue[i]?.socket?.id === socketId) queue.splice(i, 1);
  }
}

function removeLobbyByHostSocketId(socketId) {
  let removed = false;
  for (const [id, lobby] of lobbies.entries()) {
    if (lobby.hostSocketId === socketId) {
      lobbies.delete(id);
      removed = true;
    }
  }
  return removed;
}

function removeStaleLobbies(io) {
  let removed = false;
  for (const [id, lobby] of lobbies.entries()) {
    if (!io.sockets.sockets.get(lobby.hostSocketId)) {
      lobbies.delete(id);
      removed = true;
    }
  }
  return removed;
}

function startMatch(io, dbPath, p1, p2) {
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

export default function registerMatchmaking(io, socket, options = {}) {
  const { dbPath } = options;

  socket.on("requestLobbies", () => {
    const removed = removeStaleLobbies(io);
    if (removed) emitLobbies(io);
    else socket.emit("lobbiesUpdated", Array.from(lobbies.values()).map(toLobbyView));
  });

  socket.on("createLobby", (payload) => {
    const user = payload?.user || {};
    const visibility = payload?.visibility === "private" ? "private" : "public";
    const deckId = payload?.deckId;

    removeFromQueue(socket.id);
    removeLobbyByHostSocketId(socket.id);

    const lobby = {
      id: createLobbyId(),
      hostSocketId: socket.id,
      hostUser: user,
      hostDeckId: deckId,
      visibility,
      accessCode: visibility === "private" ? createLobbyCode() : null,
      createdAt: Date.now()
    };

    lobbies.set(lobby.id, lobby);
    socket.emit("lobbyCreated", {
      ...toLobbyView(lobby),
      accessCode: lobby.accessCode
    });
    emitLobbies(io);
  });

  socket.on("cancelLobby", () => {
    const removed = removeLobbyByHostSocketId(socket.id);
    if (removed) emitLobbies(io);
  });

  socket.on("joinLobby", (payload) => {
    const lobbyId = String(payload?.lobbyId || "");
    const joinUser = payload?.user || {};
    const joinDeckId = payload?.deckId;
    const providedCode = String(payload?.accessCode || "").trim().toUpperCase();
    if (!lobbyId) {
      socket.emit("error", { message: "Lobby id missing." });
      return;
    }

    const lobby = lobbies.get(lobbyId);
    if (!lobby) {
      socket.emit("error", { message: "Lobby not available anymore." });
      emitLobbies(io);
      return;
    }

    if (lobby.hostSocketId === socket.id) {
      socket.emit("error", { message: "Cannot join your own lobby." });
      return;
    }

    if (lobby.visibility === "private") {
      if (!providedCode) {
        socket.emit("error", { message: "Private lobby code required." });
        return;
      }
      if (providedCode !== String(lobby.accessCode || "").toUpperCase()) {
        socket.emit("error", { message: "Invalid private lobby code." });
        return;
      }
    }

    const hostSocket = io.sockets.sockets.get(lobby.hostSocketId);
    if (!hostSocket) {
      lobbies.delete(lobbyId);
      emitLobbies(io);
      socket.emit("error", { message: "Lobby host disconnected." });
      return;
    }

    removeFromQueue(socket.id);
    removeFromQueue(hostSocket.id);
    removeLobbyByHostSocketId(socket.id);
    lobbies.delete(lobbyId);
    emitLobbies(io);

    const hostPlayer = { socket: hostSocket, user: lobby.hostUser, deckId: lobby.hostDeckId };
    const joinPlayer = { socket, user: joinUser, deckId: joinDeckId };
    startMatch(io, dbPath, hostPlayer, joinPlayer);
  });

  socket.on("findMatch", (payload) => {
    // Supporta sia { user, deckId } sia il vecchio formato con solo user
    const user = payload && typeof payload === "object" && "user" in payload ? payload.user : payload;
    const clientDeckId = payload && typeof payload === "object" ? payload.deckId : undefined;
    const u = user || {};
    // SECURITY: Deck id validated server-side against user's unlockedDecks from db.
    removeFromQueue(socket.id);
    removeLobbyByHostSocketId(socket.id);
    queue.push({ socket, user: u, deckId: clientDeckId });

    if (queue.length >= 2) {
      const p1 = queue.shift();
      const p2 = queue.shift();
      startMatch(io, dbPath, p1, p2);
    }
  });

  socket.on("disconnect", () => {
    removeFromQueue(socket.id);
    const removed = removeLobbyByHostSocketId(socket.id);
    if (removed) emitLobbies(io);
  });
}
