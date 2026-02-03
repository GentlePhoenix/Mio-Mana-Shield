import fs from "fs";

const DEFAULT_DECK_ID = "1";
const TARGET_DECK_SIZE = 50;

/**
 * Carica il mazzo di default (id 1) dal db e restituisce un array di 50 carte.
 * Ogni elemento è un oggetto carta (senza instanceId; verrà aggiunto in initMatch).
 * Se il db non è disponibile o il mazzo ha meno di 50 carte, si ripetono carte per arrivare a 50.
 */
export function loadDefaultDeck(dbPath) {
  if (!dbPath) return buildStubDeck(TARGET_DECK_SIZE);

  let db;
  try {
    db = JSON.parse(fs.readFileSync(dbPath, "utf-8"));
  } catch {
    return buildStubDeck(TARGET_DECK_SIZE);
  }

  const deckCards = (db.deckCards || []).filter(
    (entry) => String(entry.deckId) === DEFAULT_DECK_ID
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
