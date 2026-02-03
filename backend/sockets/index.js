import { Server } from "socket.io";
import registerMatchmaking from "./matchmaking.js";
import registerMatchHandlers from "./match.handlers.js";

export default function initSockets(server, options = {}) {
  const io = new Server(server, { cors: { origin: "*" } });

  io.on("connection", socket => {
    registerMatchmaking(io, socket, options);
    registerMatchHandlers(io, socket);
  });
}
