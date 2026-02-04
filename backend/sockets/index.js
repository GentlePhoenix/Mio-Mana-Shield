import { Server } from "socket.io";
import registerMatchmaking from "./matchmaking.js";
import registerMatchHandlers from "./match.handlers.js";

export default function initSockets(server, options = {}) {
  const io = new Server(server, { cors: { origin: "*" } });
  // SECURITY: Restrict CORS in production and add socket auth middleware (io.use)
  // to verify a server-issued session/token before allowing game actions.

  io.on("connection", socket => {
    registerMatchmaking(io, socket, options);
    registerMatchHandlers(io, socket);
  });
}
