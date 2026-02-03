import { Server } from "socket.io";
import registerMatchmaking from "./matchmaking.js";
import registerMatchHandlers from "./match.handlers.js";

export default function initSockets(server) {
  const io = new Server(server, { cors: { origin: "*" } });

  io.on("connection", socket => {
    registerMatchmaking(io, socket);
    registerMatchHandlers(io, socket);
  });
}
