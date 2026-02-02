import sqlite3 from "sqlite3"

export const db = new sqlite3.Database("game.db")

db.run(`
  CREATE TABLE IF NOT EXISTS matches (
    id TEXT,
    player1 TEXT,
    player2 TEXT,
    winner TEXT,
    ended_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`)
