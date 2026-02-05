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
        targetShieldInstanceId: match.pendingBlockerChoice.targetShieldInstanceId
      };
    } else {
      waitingForBlocker = true;
    }
  }

  // Invia il campo con ogni carta esplicitamente (incluso tapped) per il combat
  const youField = (you.field || []).map((c) => ({ ...c, tapped: !!c.tapped }));

  const stack = match.stack || [];
  const canRespond = stack.length > 0 && match.turn !== playerKey;
  const floatingMana = you.floatingMana ?? 0;

  // Il giocatore di turno non può passare fase finché il difensore deve agire (bloccante o scudo rotto)
  const blockEndPhase = match.turn === playerKey && !!(match.pendingBlockerChoice || match.pendingBrokenShield);

  return {
    matchId: match.id,
    you: {
      ...you,
      field: youField,
      youAre: playerKey,
      deckCount: you.deck.length,
      maxCardsPlayableThisMain: you.maxCardsPlayableThisMain ?? 0,
      cardsPlayedThisMainPhase: you.cardsPlayedThisMainPhase ?? 0,
      floatingMana,
      pendingBrokenShield,
      pendingBlockerChoice,
      waitingForBlocker,
      waitingForBrokenShield,
      canRespond,
      blockEndPhase
    },
    enemy: {
      username: enemy.username,
      league: enemy.league,
      rank: enemy.rank,
      avatarUrl: enemy.avatarUrl,
      frameUrl: enemy.frameUrl,
      life: enemy.life,
      mana: enemy.mana,
      field: [...enemy.field],
      shields: [...enemy.shields],
      deckCount: enemy.deck.length,
      graveyardCount: enemy.graveyard.length,
      hand: Array(enemy.hand.length).fill({ hidden: true })
    },
    phase: match.phase,
    turn: match.turn,
    stack: stack.map((item) => ({ card: item.card, playerKey: item.playerKey }))
  };
}
