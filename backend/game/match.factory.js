import { uuid } from "../utils/uuid.js";
import { shuffle } from "../utils/shuffle.js";

const INITIAL_LIFE = 1;
const INITIAL_HAND_SIZE = 7;
const SHIELDS_COUNT = 5;

function createPlayer({ socket, user }) {
  return {
    socketId: socket.id,
    userId: user?.id ?? user?.userId ?? null,
    username: user?.username ?? "Player",
    league: user?.league ?? "Wood",
    rank: user?.rank != null ? user.rank : 0,
    avatarUrl: user?.avatarUrl ?? null,
    frameUrl: user?.frameUrl ?? null,
    life: INITIAL_LIFE,
    mana: 0,
    hand: [],
    field: [],
    graveyard: [],
    shields: [],
    deck: [],
    manaSacrificedThisPhase: false,
    maxCardsPlayableThisMain: 0,
    cardsPlayedThisMainPhase: 0,
    floatingMana: 0
  };
}

/**
 * Clona il template del mazzo (50 carte) assegnando un instanceId a ogni carta.
 */
function buildDeckFromTemplate(template) {
  return template.map((card) => ({
    ...card,
    instanceId: uuid()
  }));
}

/**
 * Inizializza il match:
 * - Ogni giocatore ha il proprio mazzo (50 carte), mescolato
 * - deckTemplateP1 per p1, deckTemplateP2 per p2 (se uno solo passato, si usa per entrambi)
 * - Coin flip per chi comincia
 * - 5 scudi in zona scudi e 7 carte in mano per ciascuno
 */
export function initMatch(match, deckTemplateP1, deckTemplateP2) {
  const t1 = deckTemplateP1 && deckTemplateP1.length > 0 ? deckTemplateP1 : null;
  const t2 = deckTemplateP2 && deckTemplateP2.length > 0 ? deckTemplateP2 : t1;
  const template1 = t1 || t2;
  const template2 = t2 || t1;
  if (!template1 || template1.length === 0) {
    throw new Error("initMatch: almeno un deckTemplate richiesto (50 carte)");
  }

  const p1 = match.players.p1;
  p1.deck = shuffle(buildDeckFromTemplate([...template1]));
  p1.shields = p1.deck.splice(0, SHIELDS_COUNT);
  p1.hand = p1.deck.splice(0, INITIAL_HAND_SIZE);

  const p2 = match.players.p2;
  p2.deck = shuffle(buildDeckFromTemplate([...template2]));
  p2.shields = p2.deck.splice(0, SHIELDS_COUNT);
  p2.hand = p2.deck.splice(0, INITIAL_HAND_SIZE);

  match.turn = Math.random() < 0.5 ? "p1" : "p2";
  match.phase = "mana"; /* primo turno: mana-step prima della main (converti una carta in +1 Mana-Level) */
  match.players[match.turn].manaSacrificedThisPhase = false;
  match.stack = match.stack || [];
  match.stackPriority = match.stackPriority ?? null;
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
    stackPriority: null,
    status: "running",
    turnCount: 1,
    winner: null,
    // When a player has more than the allowed hand size
    // at end of turn, we store a small state object here
    // to force discards down to the limit before passing turn.
    pendingDiscard: null
  };
}
