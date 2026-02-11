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

  const aid = String(attackerInstanceId ?? "");
  const tid = String(targetShieldInstanceId ?? "");
  const creature = player.field.find((c) => String(c.instanceId) === aid);
  if (!creature) {
    throw new Error("Creature not found on battlefield");
  }
  // Summoning sickness: non puÃ² attaccare il turno in cui Ã¨ stata evocata, a meno che non abbia Agility
  if (creature.summoningSickness && !hasAgility(creature)) {
    throw new Error("Creature cannot attack the turn it was played (summoning sickness). Agility allows attacking immediately.");
  }
  // Una creatura giÃ  tappata non puÃ² essere dichiarata nuovamente come attaccante
  if (creature.tapped) {
    throw new Error("Creature is tapped and cannot attack.");
  }

  const shieldIndex = enemy.shields.findIndex((s) => String(s.instanceId) === tid);
  if (shieldIndex === -1) {
    throw new Error("Shield not found");
  }

  // DICHIARAZIONE ATTACCANTE SU SCUDO: la creatura viene tappata
  creature.tapped = true;

  // Se il difensore ha almeno una creatura stappata, la prioritÃ  passa a lui per scegliere un bloccante
  const hasUntappedDefender = (enemy.field ?? []).some((c) => !c.tapped);
  if (hasUntappedDefender) {
    match.pendingBlockerChoice = {
      attackerInstanceId,
      targetShieldInstanceId,
      attackerKey: playerKey,
      defenderKey: enemyKey
    };
    return;
  }

  // Nessuna creatura in difesa: lo scudo si rompe subito
  const [brokenShield] = enemy.shields.splice(shieldIndex, 1);
  if (brokenShield) {
    // RULE: quando uno scudo viene rotto, il difensore deve scegliere
    // se aggiungere la carta alla mano o (se Ã¨ un removal/board-wipe/draw)
    // giocarla gratuitamente tramite il banner lato client.
    match.pendingBrokenShield = {
      defenderKey: enemyKey,
      card: brokenShield
    };
  }
}

