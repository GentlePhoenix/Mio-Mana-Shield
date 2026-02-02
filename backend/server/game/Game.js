import { PHASES } from "./phases.js"
import { shuffle, createDeck } from "../utils.js"

export class Game {
  constructor(id, p1, p2) {
    this.id = id
    this.players = [p1, p2]

    this.turn = p1
    this.phase = PHASES[0]
    this.priority = p1

    this.stack = []

    this.decks = {
      [p1]: shuffle(createDeck()),
      [p2]: shuffle(createDeck())
    }

    this.hands = {
      [p1]: [],
      [p2]: []
    }

    this.battlefield = {
      [p1]: [],
      [p2]: []
    }

    this.life = {
      [p1]: 20,
      [p2]: 20
    }

    this.finished = false
    this.winner = null
    this.log = []
    this.passedThisRound = new Set()
  }
}
