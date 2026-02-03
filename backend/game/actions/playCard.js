import { validatePlayCard } from "../rules/validation.js";
import { resolveSpell } from "../rules/spells.js";

export function playCard(match, playerKey, instanceId, targets = []) {
  const player = match.players[playerKey];
  const enemyKey = playerKey === "p1" ? "p2" : "p1";

  const card = validatePlayCard(match, playerKey, instanceId);

  // paga costo
  if (card.cost !== undefined) {
    player.mana -= card.cost;
  }

  player.cardsPlayedThisMainPhase = (player.cardsPlayedThisMainPhase ?? 0) + 1;

  // rimuovi dalla mano
  player.hand = player.hand.filter(c => c.instanceId !== instanceId);

  // CREATURE
  if (card.type === "creatures") {
    card.zone = "field";
    card.tapped = true; // summoning sickness
    card.damage = 0;

    player.field.push(card);
    return;
  }

  // SPELL
  if (card.type === "spells") {
    resolveSpell(match, playerKey, card, targets);

    card.zone = "graveyard";
    player.graveyard.push(card);
    return;
  }

  throw new Error("Unknown card type");
}

