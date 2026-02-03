export function resolveSpell(match, playerKey, card, targets) {
  const enemyKey = playerKey === "p1" ? "p2" : "p1";
  const enemy = match.players[enemyKey];

  switch (card.effect) {

    case "damage_player": {
      if (!targets.length || targets[0].type !== "player") {
        throw new Error("Invalid target");
      }

      enemy.life -= card.value;

      if (enemy.life <= 0) {
        match.winner = playerKey;
        match.status = "finished";
      }
      break;
    }

    case "damage_creature": {
      const targetId = targets[0]?.id;
      const creature = enemy.field.find(c => c.instanceId === targetId);

      if (!creature) throw new Error("Target creature not found");

      creature.damage += card.value;
      if (creature.damage >= creature.life) {
        enemy.field = enemy.field.filter(c => c.instanceId !== creature.instanceId);
        creature.zone = "graveyard";
        enemy.graveyard.push(creature);
      }
      break;
    }

    default:
      throw new Error("Unknown spell effect");
  }
}
