import { hasAgility } from "../rules/creatures.js";

/**
 * attackers: array di instanceId delle creature che attaccano
 */
export function attack(match, playerKey, attackers) {
  const player = match.players[playerKey];
  const enemyKey = playerKey === "p1" ? "p2" : "p1";
  const enemy = match.players[enemyKey];

  if (match.turn !== playerKey) {
    throw new Error("Not your turn");
  }

  if (match.phase !== "combat") {
    throw new Error("You can only attack in combat phase");
  }

  const attackerIds = Array.isArray(attackers)
    ? attackers.map((id) => String(id)).filter(Boolean)
    : [];
  if (attackerIds.length === 0) {
    throw new Error("No attackers specified");
  }

  // validazione: le creature devono essere in campo (confronto normalizzato a stringa)
  const attackingCreatures = player.field.filter((c) =>
    attackerIds.includes(String(c.instanceId))
  );

  if (attackingCreatures.length !== attackerIds.length) {
    throw new Error("Some attackers are not valid");
  }

  attackingCreatures.forEach((c) => {
    // Summoning sickness: evocata questo turno non puÃ² attaccare, a meno che non abbia Agility
    if (c.summoningSickness && !hasAgility(c)) {
      throw new Error("Creature cannot attack the turn it was played (summoning sickness). Agility allows attacking immediately.");
    }
    // Una creatura giÃ  tappata non puÃ² essere dichiarata nuovamente come attaccante
    if (c.tapped) {
      throw new Error("Creature is tapped and cannot attack.");
    }
    // DICHIARAZIONE ATTACCANTE: la creatura viene tappata
    c.tapped = true;
  });

  // Attacco diretto all'avatar (nessuno scudo): se il difensore ha almeno una creatura stappata,
  // la prioritÃ  passa a lui per scegliere un bloccante (o passare).
  const noShields = (enemy.shields?.length ?? 0) === 0;
  const hasUntappedDefender = (enemy.field ?? []).some((c) => !c.tapped);
  if (noShields && hasUntappedDefender && attackerIds.length === 1) {
    match.pendingBlockerChoice = {
      type: "direct",
      attackerInstanceId: attackerIds[0],
      attackerKey: playerKey,
      defenderKey: enemyKey
    };
    return;
  }

  // Calcolo danni (power puÃ² essere undefined â†’ 0)
  const totalDamage = attackingCreatures.reduce(
    (sum, c) => sum + (Number(c.power) || 0),
    0
  );
  enemy.life = Math.max(0, (enemy.life ?? 0) - totalDamage);

  // check game over
  if (enemy.life <= 0) {
    enemy.life = 0;
    match.winner = playerKey;
    match.status = "finished";
  }
}

