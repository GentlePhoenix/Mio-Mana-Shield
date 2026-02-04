import { validatePlayCard } from "../rules/validation.js";
import { resolveSpell } from "../rules/spells.js";

/**
 * Risolve l'elemento in cima allo stack (creatura in campo, spell effetto + cimitero).
 */
export function resolveStackTop(match) {
  const item = match.stack.pop();
  if (!item) return;
  const { card, playerKey, targets } = item;
  const player = match.players[playerKey];

  if (card.type === "creatures") {
    card.zone = "field";
    card.tapped = false;
    card.summoningSickness = true;
    card.damage = 0;
    player.field.push(card);
    return;
  }

  // SPELL
  resolveSpell(match, playerKey, card, targets || []);
  card.zone = "graveyard";
  player.graveyard.push(card);
}

export function playCard(match, playerKey, instanceId, targets = []) {
  const player = match.players[playerKey];

  if (!match.stack) match.stack = [];
  if (match.stack.length > 0) {
    throw new Error("Attendi che l'avversario risponda (contro o risolvi)");
  }

  const card = validatePlayCard(match, playerKey, instanceId);

  // paga costo
  if (card.cost !== undefined) {
    player.mana -= card.cost;
  }

  player.cardsPlayedThisMainPhase = (player.cardsPlayedThisMainPhase ?? 0) + 1;

  // rimuovi dalla mano
  player.hand = player.hand.filter(c => c.instanceId !== instanceId);

  // Metti sulla pila di risoluzione (stack): l'avversario può controbattere o lasciare risolvere
  match.stack.push({ card, playerKey, targets: targets || [] });

  // Se il difensore (avversario) ha mana accumulato 0, salta la priorità e risolvi subito
  const enemyKey = playerKey === "p1" ? "p2" : "p1";
  const defender = match.players[enemyKey];
  if ((defender.floatingMana ?? 0) <= 0) {
    resolveStackTop(match);
  }
}
