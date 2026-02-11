/**
 * Il difensore sceglie una creatura con cui bloccare l'attaccante, oppure passa (non bloccare).
 * - Attacco su scudo: se passa â†’ scudo si rompe (pendingBrokenShield); se blocca â†’ combattimento.
 * - Attacco diretto all'avatar: se passa â†’ danno alla vita; se blocca â†’ combattimento, nessun danno all'avatar.
 */
export function chooseBlocker(match, defenderKey, blockerInstanceId) {
  const pending = match.pendingBlockerChoice;
  if (!pending || pending.defenderKey !== defenderKey) {
    throw new Error("No pending blocker choice for you");
  }

  const attackerKey = pending.attackerKey;
  const aid = String(pending.attackerInstanceId ?? "");
  const tid = String(pending.targetShieldInstanceId ?? "");
  const isDirectAttack = pending.type === "direct" || !tid;
  const attacker = match.players[attackerKey].field.find(
    (c) => String(c.instanceId) === aid
  );
  const defender = match.players[defenderKey];
  const shieldIndex = isDirectAttack
    ? -1
    : defender.shields.findIndex((s) => String(s.instanceId) === tid);

  if (!attacker) {
    match.pendingBlockerChoice = null;
    throw new Error("Attack target no longer valid");
  }
  if (!isDirectAttack && shieldIndex === -1) {
    match.pendingBlockerChoice = null;
    throw new Error("Attack target no longer valid");
  }

  // Pass (non bloccare)
  if (blockerInstanceId == null || blockerInstanceId === "") {
    if (isDirectAttack) {
      // Attacco diretto: il danno va all'avatar del difensore
      const attackerPower = Number(attacker.power) || 0;
      defender.life = Math.max(0, (defender.life ?? 0) - attackerPower);
      if (defender.life <= 0) {
        defender.life = 0;
        match.winner = attackerKey;
        match.status = "finished";
      }
    } else {
      // Attacco su scudo: rompi lo scudo
      const [brokenShield] = defender.shields.splice(shieldIndex, 1);
      if (brokenShield) {
        match.pendingBrokenShield = {
          defenderKey,
          card: brokenShield
        };
      }
    }
    match.pendingBlockerChoice = null;
    return;
  }

  // Blocca: la creatura bloccante deve essere in campo del difensore
  const bid = String(blockerInstanceId ?? "");
  const blocker = defender.field.find((c) => String(c.instanceId) === bid);
  if (!blocker) {
    throw new Error("Blocker creature not found on your battlefield");
  }
  if (blocker.tapped) {
    throw new Error("Blocker creature is tapped and cannot block");
  }

  // Quando un bloccante blocca, viene tappato
  blocker.tapped = true;

  // Combattimento: ognuna infligge danno pari alla sua forza alla vita dell'altra
  const attackerPower = Number(attacker.power) || 0;
  const blockerPower = Number(blocker.power) || 0;

  blocker.damage = (blocker.damage || 0) + attackerPower;
  attacker.damage = (attacker.damage || 0) + blockerPower;

  const attackerLife = Number(attacker.life) || 0;
  const blockerLife = Number(blocker.life) || 0;

  // Morti: vita <= 0 â†’ pila degli scarti
  if (blocker.damage >= blockerLife) {
    defender.field = defender.field.filter((c) => c.instanceId !== blocker.instanceId);
    blocker.zone = "graveyard";
    defender.graveyard.push(blocker);
  }
  if (attacker.damage >= attackerLife) {
    const attackerPlayer = match.players[attackerKey];
    attackerPlayer.field = attackerPlayer.field.filter(
      (c) => c.instanceId !== attacker.instanceId
    );
    attacker.zone = "graveyard";
    attackerPlayer.graveyard.push(attacker);
  }

  // Dopo lo scontro, le creature sopravvissute tornano alla vita originaria
  // (azzeriamo il danno accumulato).
  if (blocker && !defender.graveyard.includes(blocker)) {
    blocker.damage = 0;
  }
  if (attacker) {
    const attackerPlayer = match.players[attackerKey];
    const stillOnField = attackerPlayer.field.find((c) => c.instanceId === attacker.instanceId);
    if (stillOnField) {
      stillOnField.damage = 0;
    }
  }

  match.pendingBlockerChoice = null;
}

