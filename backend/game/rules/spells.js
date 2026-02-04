/**
 * Restituisce l'effetto canonico della carta (per db con effect in testo).
 */
export function getSpellEffect(card) {
  const eff = (card.effect || "").toLowerCase();
  const type = (card.type || "").toLowerCase();
  if (eff.includes("draw") || type === "cards-draw") return "draw_cards";
  if (eff.includes("kill all") || type === "board-wipes") return "board_wipe";
  if (eff.includes("kill two") || type === "double-removals") return "damage_creature"; // 2 targets
  if (eff.includes("kill a creature") || eff.includes("damage") || type === "single-removals") return "damage_creature";
  if (eff.includes("damage_player") || eff.includes("player")) return "damage_player";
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
      const count = (card.type === "double-removals" || (card.effect || "").toLowerCase().includes("two")) ? 2 : 1;
      const toUse = targets.slice(0, count);
      if (toUse.length < count) {
        throw new Error(`This spell requires ${count} creature target(s)`);
      }
      const value = card.value ?? 0;
      for (const t of toUse) {
        const targetId = t?.id ?? t?.instanceId;
        const creature = enemy.field.find(c => c.instanceId === targetId);
        if (!creature) throw new Error("Target creature not found");
        creature.damage = (creature.damage || 0) + value;
        if (creature.damage >= creature.life) {
          enemy.field = enemy.field.filter(c => c.instanceId !== creature.instanceId);
          creature.zone = "graveyard";
          enemy.graveyard.push(creature);
        }
      }
      break;
    }

    case "board_wipe": {
      const toGraveyard = [...(enemy.field || [])];
      enemy.field = [];
      toGraveyard.forEach(c => {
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

    default:
      throw new Error("Unknown spell effect: " + (effect || card.effect));
  }
}
