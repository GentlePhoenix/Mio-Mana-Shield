/**
 * Restituisce l'effetto canonico della carta (per db con effect in testo).
 */
export function getSpellEffect(card) {
  const eff = (card.effect || "").toLowerCase();
  const type = (card.type || "").toLowerCase();
  if (eff.includes("draw") || type === "cards-draw") return "draw_cards";
  if (eff.includes("kill all") || type === "board-wipes") return "board_wipe";
  if (eff.includes("kill up to two") || eff.includes("kill two") || type === "double-removals") return "damage_creature"; // up to 2 targets
  if (eff.includes("kill a creature") || eff.includes("damage") || type === "single-removals") return "damage_creature";
  if (eff.includes("damage_player") || eff.includes("player")) return "damage_player";
  if (eff.includes("counter") || type === "counters") return "counter_spell";
  return card.effect || null;
}

export function resolveSpell(match, playerKey, card, targets = []) {
  const enemyKey = playerKey === "p1" ? "p2" : "p1";
  const enemy = match.players[enemyKey];
  const player = match.players[playerKey];
  const effect = getSpellEffect(card);

  switch (effect) {

    case "damage_player": {
      if (!targets.length || targets[0].type !== "player") {
        throw new Error("Invalid target");
      }
      const dmg = card.value ?? 0;
      enemy.life -= dmg;
      if (enemy.life <= 0) {
        match.winner = playerKey;
        match.status = "finished";
      }
      break;
    }

    case "damage_creature": {
      const effLower = (card.effect || "").toLowerCase();
      const isUpToTwo = card.type === "double-removals" || effLower.includes("up to two");
      const maxCount = (card.type === "double-removals" || effLower.includes("two")) ? 2 : 1;
      const minCount = isUpToTwo ? 1 : maxCount; // double-removal: 1 o 2 bersagli (non 0)
      const toUse = targets.slice(0, maxCount);
      if (toUse.length < minCount) {
        throw new Error(`This spell requires ${minCount} to ${maxCount} creature target(s)`);
      }
      const isKill = effLower.includes("kill") || card.type === "single-removals" || card.type === "double-removals";
      const value = card.value ?? (isKill ? 9999 : 0); // removal "Kill" = danno letale se value non impostato
      for (const t of toUse) {
        const targetId = t?.id ?? t?.instanceId;
        // owner: "self" → bersaglia le proprie creature, altrimenti di default quelle avversarie
        const isSelfTarget = t?.owner === "self";
        const ownerPlayer = isSelfTarget ? player : enemy;
        const ownerField = ownerPlayer.field || [];
        const creature = ownerField.find(c => c.instanceId === targetId);
        if (!creature) throw new Error("Target creature not found");
        creature.damage = (creature.damage || 0) + value;
        if (creature.damage >= creature.life) {
          ownerPlayer.field = ownerPlayer.field.filter(c => c.instanceId !== creature.instanceId);
          creature.zone = "graveyard";
          ownerPlayer.graveyard.push(creature);
        }
      }
      break;
    }

    case "board_wipe": {
      // Uccide tutte le creature in tutti i campi: sia del giocatore che dell'avversario
      const playerToGY = [...(player.field || [])];
      player.field = [];
      playerToGY.forEach(c => {
        c.zone = "graveyard";
        player.graveyard.push(c);
      });
      const enemyToGY = [...(enemy.field || [])];
      enemy.field = [];
      enemyToGY.forEach(c => {
        c.zone = "graveyard";
        enemy.graveyard.push(c);
      });
      break;
    }

    case "draw_cards": {
      // La carta draw-cards (tipo cards-draw) fa sempre pescare 2 carte
      const n = card.type === "cards-draw" ? 2 : (card.value ?? 2);
      for (let i = 0; i < n && player.deck.length > 0; i++) {
        const drawn = player.deck.shift();
        if (drawn) player.hand.push(drawn);
      }
      break;
    }

    case "counter_spell":
      // Le carte Counter si usano solo come risposta (playCounter), non si risolvono qui
      break;

    default:
      throw new Error("Unknown spell effect: " + (effect || card.effect));
  }
}
