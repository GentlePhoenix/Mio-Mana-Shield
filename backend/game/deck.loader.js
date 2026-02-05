import fs from "fs";

const DEFAULT_DECK_ID = "1";
const TARGET_DECK_SIZE = 50;

/**
 * Carica il mazzo di default (id 1) dal db e restituisce un array di 50 carte.
 * Ogni elemento è un oggetto carta (senza instanceId; verrà aggiunto in initMatch).
 * Se il db non è disponibile o il mazzo ha meno di 50 carte, si ripetono carte per arrivare a 50.
 */
/**
 * Carica un mazzo per ID dal db. Se deckId è null/undefined usa il default "1".
 * Restituisce un array di 50 carte (ripetute se necessario).
 */
export function loadDeckById(dbPath, deckId) {
  const id = deckId != null && String(deckId).trim() !== "" ? String(deckId) : DEFAULT_DECK_ID;
  if (!dbPath) return buildStubDeck(TARGET_DECK_SIZE);

  let db;
  try {
    db = JSON.parse(fs.readFileSync(dbPath, "utf-8"));
  } catch {
    return buildStubDeck(TARGET_DECK_SIZE);
  }

  const deckCards = (db.deckCards || []).filter(
    (entry) => String(entry.deckId) === id
  );
  const cards = db.cards || [];

  const flat = [];
  for (const entry of deckCards) {
    const card = cards.find((c) => c.id === entry.cardId);
    if (!card) continue;
    const quantity = Math.max(0, Number(entry.quantity) || 0);
    for (let i = 0; i < quantity; i++) {
      flat.push({ ...card });
    }
  }

  if (flat.length === 0) return buildStubDeck(TARGET_DECK_SIZE);

  const result = [];
  for (let i = 0; i < TARGET_DECK_SIZE; i++) {
    result.push({ ...flat[i % flat.length] });
  }
  return result;
}

export function loadDefaultDeck(dbPath) {
  return loadDeckById(dbPath, DEFAULT_DECK_ID);
}

function buildStubDeck(size) {
  const deck = [];
  for (let i = 0; i < size; i++) {
    deck.push({
      id: "stub-" + i,
      name: "Card",
      type: "creatures",
      power: "1",
      life: "1",
      image: "",
      background: "",
      effect: ""
    });
  }
  return deck;
}
