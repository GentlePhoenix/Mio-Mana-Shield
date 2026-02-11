import { resolveSpell, getSpellEffect } from "../rules/spells.js";

const PLAYABLE_BROKEN_SHIELD_TYPES = [
  "single-removals",
  "double-removals",
  "board-wipes",
  "cards-draw"
];

function canPlayBrokenShieldForFree(card) {
  return card && PLAYABLE_BROKEN_SHIELD_TYPES.includes(card.type);
}

/**
 * Risolve la carta scudo rotta: il difensore puÃ² "Gioca gratis" (rivelando) se Ã¨ removal/draw/board-wipe,
 * oppure "Aggiungi alla mano" senza rivelarla.
 * @param {object} match
 * @param {string} playerKey - deve essere il difensore (chi ha perso lo scudo)
 * @param {"play"|"addToHand"} choice
 * @param {array} targets - opzionale, per spell che richiedono bersagli (es. damage_creature)
 */
export function resolveBrokenShield(match, playerKey, choice, targets = []) {
  const pending = match.pendingBrokenShield;
  if (!pending || pending.defenderKey !== playerKey) {
    throw new Error("No broken shield to resolve or not the defender");
  }

  const defender = match.players[playerKey];
  const card = pending.card;

  if (choice === "addToHand") {
    defender.hand.push(card);
    match.pendingBrokenShield = null;
    return;
  }

  if (choice === "play") {
    if (!canPlayBrokenShieldForFree(card)) {
      throw new Error("This card cannot be played for free from a broken shield");
    }
    resolveSpell(match, playerKey, card, targets);
    card.zone = "graveyard";
    defender.graveyard.push(card);
    match.pendingBrokenShield = null;
    return;
  }

  throw new Error("Invalid choice: use 'play' or 'addToHand'");
}

export { canPlayBrokenShieldForFree };

