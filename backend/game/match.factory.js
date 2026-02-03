import { uuid } from "../utils/uuid.js";
import { shuffle } from "../utils/shuffle.js";

export function createMatch(p1, p2) {
  return {
    id: uuid(),
    roomId: uuid(),
    players: {
      p1: createPlayer(p1),
      p2: createPlayer(p2)
    },
    turn: "p1",
    phase: "draw",
    stack: [],
    status: "running",
    turnCount: 1,
    winner: null
  };
}
