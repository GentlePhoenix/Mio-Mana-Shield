export function getPlayerView(match, playerKey) {
  const enemyKey = playerKey === "p1" ? "p2" : "p1";
  const you = match.players[playerKey];
  const enemy = match.players[enemyKey];

  let pendingBrokenShield = null;
  let waitingForBrokenShield = false;
  if (match.pendingBrokenShield && match.pendingBrokenShield.defenderKey === playerKey) {
    const card = match.pendingBrokenShield.card;
    const playableTypes = ["single-removals", "double-removals", "board-wipes", "cards-draw"];
    pendingBrokenShield = {
      card,
      canPlayForFree: card && playableTypes.includes(card.type)
    };
  } else if (match.pendingBrokenShield) {
    // L'altro giocatore sta risolvendo uno scudo rotto: sei in attesa
    waitingForBrokenShield = true;
  }

  let pendingBlockerChoice = null;
  let waitingForBlocker = false;
  if (match.pendingBlockerChoice) {
    if (match.pendingBlockerChoice.defenderKey === playerKey) {
      pendingBlockerChoice = {
        attackerInstanceId: match.pendingBlockerChoice.attackerInstanceId,
        targetShieldInstanceId: match.pendingBlockerChoice.targetShieldInstanceId ?? null,
        type: match.pendingBlockerChoice.type ?? null
      };
    } else {
      waitingForBlocker = true;
    }
  }

  // Pending discard step when a player ends the turn with more than the hand limit.
  const HAND_LIMIT = 7;
  let pendingDiscard = null;
  let waitingForDiscard = false;
  if (match.pendingDiscard) {
    if (match.pendingDiscard.playerKey === playerKey) {
      const extraCards = Math.max(0, (you.hand?.length ?? 0) - HAND_LIMIT);
      if (extraCards > 0) {
        pendingDiscard = {
          handLimit: HAND_LIMIT,
          extraCards
        };
      }
    } else {
      waitingForDiscard = true;
    }
  }

  // Invia il campo con ogni carta esplicitamente (incluso tapped) per il combat
  const youField = (you.field || []).map((c) => ({ ...c, tapped: !!c.tapped }));

  const stack = match.stack || [];
  const stackPriority = match.stackPriority ?? null;
  const canRespond = stack.length > 0 && stackPriority === playerKey;


  // Il giocatore di turno non può passare fase finché:
  // - il difensore deve agire (bloccante o scudo rotto)
  // - deve scartare per rientrare nel limite di carte in mano
  const blockEndPhase =
    match.turn === playerKey &&
    !!(
      match.pendingBlockerChoice ||
      match.pendingBrokenShield ||
      (pendingDiscard && (you.hand?.length ?? 0) > HAND_LIMIT)
    );

  const enemyField = enemy.field ?? [];
  const enemyShields = enemy.shields ?? [];
  const enemyHandLen = enemy.hand?.length ?? 0;

  // Quando è il turno dell'avversario, il mana del giocatore in difesa è il mana non usato il turno prima (floatingMana)
  const yourEffectiveMana = match.turn === playerKey ? (you.mana ?? 0) : (you.floatingMana ?? 0);

  return {
    matchId: match.id,
    you: {
      ...you,
      field: youField,
      youAre: playerKey,
      deckCount: (you.deck ?? []).length,
      maxMana: you.maxMana ?? 0,
      yourMana: yourEffectiveMana,
      floatingMana: you.floatingMana ?? 0,
      pendingBrokenShield,
      pendingBlockerChoice,
      waitingForBlocker,
      waitingForBrokenShield,
      pendingDiscard,
      waitingForDiscard,
      canRespond,
      stackPriority,
      blockEndPhase
    },
    enemy: {
      username: enemy.username,
      league: enemy.league,
      rank: enemy.rank,
      avatarUrl: enemy.avatarUrl,
      frameUrl: enemy.frameUrl,
      life: enemy.life,
      enemyMana: enemy.mana ?? 0,
      enemyMaxMana: enemy.maxMana ?? 0,
      field: [...enemyField],
      shields: [...enemyShields],
      deckCount: (enemy.deck ?? []).length,
      graveyardCount: (enemy.graveyard ?? []).length,
      graveyard: [...(enemy.graveyard ?? [])],
      hand: Array(enemyHandLen).fill({ hidden: true })
    },
    phase: match.phase,
    turn: match.turn,
    stack: stack.map((item) => ({
      card: item.card,
      playerKey: item.playerKey,
      isCounter: !!item.isCounter
    }))
  };
}
