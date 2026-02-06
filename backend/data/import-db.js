// import-db.js
const fs = require("fs");
const Database = require("better-sqlite3");

const jsonPath = "/Users/umbr3eus/Desktop/Mana-Shield-Project/backend/data/db.json";
const dbPath = "/Users/umbr3eus/Desktop/Mana-Shield-Project/backend/data/mana-shield.db";

const data = JSON.parse(fs.readFileSync(jsonPath, "utf-8"));
const db = new Database(dbPath);
db.pragma("foreign_keys = ON");

const tx = db.transaction(() => {
    // PREPARE
    const insertUser = db.prepare(`
    INSERT OR REPLACE INTO users (id, username, password_hash, league, rank, gold_coins)
    VALUES (@id, @username, @password, @league, @rank, @goldCoins)
  `);

    const insertDeck = db.prepare(`
    INSERT OR REPLACE INTO decks (id, name)
    VALUES (@id, @name)
  `);

    const insertCard = db.prepare(`
    INSERT OR REPLACE INTO cards (id, name, type, effect, image, background, power, life, cost)
    VALUES (@id, @name, @type, @effect, @image, @background, @powerInt, @lifeInt, @costInt)
  `);

    const insertDeckCard = db.prepare(`
    INSERT OR REPLACE INTO deck_cards (deck_id, card_id, quantity)
    VALUES (@deckIdInt, @cardId, @quantity)
  `);

    const insertAvatar = db.prepare(`INSERT OR IGNORE INTO avatars (id) VALUES (?)`);
    const insertFrame = db.prepare(`INSERT OR IGNORE INTO frames (id) VALUES (?)`);

    const insertUserAvatar = db.prepare(`
    INSERT OR IGNORE INTO user_unlocked_avatars (user_id, avatar_id)
    VALUES (?, ?)
  `);

    const insertUserFrame = db.prepare(`
    INSERT OR IGNORE INTO user_unlocked_frames (user_id, frame_id)
    VALUES (?, ?)
  `);

    const insertUserDeck = db.prepare(`
    INSERT OR IGNORE INTO user_unlocked_decks (user_id, deck_id)
    VALUES (?, ?)
  `);

    // (Consigliato) PULIZIA per evitare doppioni
    db.exec(`
    DELETE FROM user_unlocked_avatars;
    DELETE FROM user_unlocked_frames;
    DELETE FROM user_unlocked_decks;
    DELETE FROM deck_cards;
    DELETE FROM cards;
    DELETE FROM decks;
    DELETE FROM users;
    DELETE FROM avatars;
    DELETE FROM frames;
  `);

    // 1) DECKS prima (così le FK verso decks funzionano)
    for (const d of data.decks ?? []) {
        insertDeck.run(d);
    }

    // 2) CARDS
    for (const c of data.cards ?? []) {
        const powerInt = c.power === undefined || c.power === "" ? null : Number(c.power);
        const lifeInt = c.life === undefined || c.life === "" ? null : Number(c.life);
        const costInt = c.cost === undefined || c.cost === "" ? null : Number(c.cost);
        insertCard.run({ ...c, powerInt, lifeInt, costInt });
    }

    // 3) USERS + UNLOCKED
    for (const u of data.users ?? []) {
        insertUser.run(u);

        for (const a of u.unlockedAvatars ?? []) {
            insertAvatar.run(a);
            insertUserAvatar.run(u.id, a);
        }

        for (const f of u.unlockedFrames ?? []) {
            insertFrame.run(f);
            insertUserFrame.run(u.id, f);
        }

        for (const d of u.unlockedDecks ?? []) {
            insertUserDeck.run(u.id, Number(d));
        }
    }

    // 4) DECK_CARDS (per ultimo, ora decks e cards esistono)
    for (const dc of data.deckCards ?? []) {
        insertDeckCard.run({
            deckIdInt: Number(dc.deckId),
            cardId: dc.cardId,
            quantity: Number(dc.quantity ?? 1),
        });
    }
});

tx();

console.log("✅ Import completato in:", dbPath);

const counts = db.prepare(`
  SELECT 'users' tab, COUNT(*) n FROM users
  UNION ALL SELECT 'decks', COUNT(*) FROM decks
  UNION ALL SELECT 'cards', COUNT(*) FROM cards
  UNION ALL SELECT 'deck_cards', COUNT(*) FROM deck_cards
  UNION ALL SELECT 'user_unlocked_decks', COUNT(*) FROM user_unlocked_decks
  UNION ALL SELECT 'user_unlocked_avatars', COUNT(*) FROM user_unlocked_avatars
  UNION ALL SELECT 'user_unlocked_frames', COUNT(*) FROM user_unlocked_frames
`).all();

console.table(counts);
db.close();
