import { createMatch } from "../game/match.factory.js";
import { matches } from "../game/matches.store.js";

const queue = [];

export default function registerMatchmaking(io, socket) {
  socket.on("findMatch", user => {
    queue.push({ socket, user });

    if (queue.length >= 2) {
      const p1 = queue.shift();
      const p2 = queue.shift();

      const match = createMatch(p1, p2);
      matches.set(match.id, match);

      p1.socket.join(match.roomId);
      p2.socket.join(match.roomId);

      io.to(match.roomId).emit("matchFound", match.id);
    }
  });
}
