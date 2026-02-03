import { uuid } from "../utils/uuid.js";
import { shuffle } from "../utils/shuffle.js";

const INITIAL_LIFE = 20;
const INITIAL_HAND_SIZE = 5;
const DECK_SIZE = 25;

function createPlayer({ socket, user }) {
  return {
    socketId: socket.id,
    userId: user?.id ?? user?.userId ?? null,
    username: user?.username ?? "Player",
    life: INITIAL_LIFE,
    mana: 0,
    hand: [],
    field: [],
    graveyard: [],
    shields: [],
    deck: []
  };
}

function createStubDeck() {
  const deck = [];
  for (let i = 0; i < DECK_SIZE; i++) {
    deck.push({
      instanceId: uuid(),
      id: "stub-" + i,
      name: "Card",
      type: "creatures",
      power: 1,
      life: 1,
      image: "",
      background: "",
      effect: ""
    });
  }
  return shuffle(deck);
}

/**
 * Inizializza il match: mazzi, pesca 5 carte a testa, poi si può inviare matchState.
 */
export function initMatch(match) {
  for (const key of ["p1", "p2"]) {
    const p = match.players[key];
    p.deck = createStubDeck();
    p.hand = p.deck.splice(0, INITIAL_HAND_SIZE);
  }
}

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
