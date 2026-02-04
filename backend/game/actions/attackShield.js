import { hasAgility } from "../rules/creatures.js";

/**
 * Attack a specific opponent shield with one creature.
 * Taps the creature and removes (breaks) the target shield.
 */
export function attackShield(match, playerKey, attackerInstanceId, targetShieldInstanceId) {
  const player = match.players[playerKey];
  const enemyKey = playerKey === "p1" ? "p2" : "p1";
  const enemy = match.players[enemyKey];

  if (match.turn !== playerKey) {
    throw new Error("Not your turn");
  }

  if (match.phase !== "combat") {
    throw new Error("You can only attack in combat phase");
  }

  const creature = player.field.find(c => c.instanceId === attackerInstanceId);
  if (!creature) {
    throw new Error("Creature not found on battlefield");
  }
  // Summoning sickness: non può attaccare il turno in cui è stata evocata, a meno che non abbia Agility
  if (creature.summoningSickness && !hasAgility(creature)) {
    throw new Error("Creature cannot attack the turn it was played (summoning sickness). Agility allows attacking immediately.");
  }
  // Una creatura già tappata non può essere dichiarata nuovamente come attaccante
  if (creature.tapped) {
    throw new Error("Creature is tapped and cannot attack.");
  }

  const shieldIndex = enemy.shields.findIndex(s => s.instanceId === targetShieldInstanceId);
  if (shieldIndex === -1) {
    throw new Error("Shield not found");
  }

  // DICHIARAZIONE ATTACCANTE SU SCUDO: la creatura viene tappata
  creature.tapped = true;
  const [brokenShield] = enemy.shields.splice(shieldIndex, 1);
  if (brokenShield) {
    // La carta scudo rotta va al difensore (enemy): può giocarla gratis se è removal/draw/board-wipe
    // oppure aggiungerla alla mano senza rivelarla
    match.pendingBrokenShield = {
      defenderKey: enemyKey,
      card: brokenShield
    };
  }
}
