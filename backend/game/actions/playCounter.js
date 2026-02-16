/**
 * Play a Counter card on top of the stack and pass priority
 * to the player whose spell/counter is now underneath.
 * Both players can respond while they have stack priority.
 */
export function playCounter(match, playerKey, instanceId) {
  if (!match.stack || match.stack.length === 0) {
    throw new Error("Non c'e nulla sullo stack da controbattere");
  }

  if (match.stackPriority !== playerKey) {
    throw new Error("Non hai la priorita: tocca all'avversario rispondere o passare");
  }

  if (match.phase !== "main") {
    throw new Error("Si puo controbattere solo durante la main phase");
  }

  const player = match.players[playerKey];
  const card = player.hand.find(c => c.instanceId === instanceId);
  if (!card) {
    throw new Error("Carta non in mano");
  }

  if ((card.type || "").toLowerCase() !== "counters") {
    throw new Error("Solo carte Counter possono controbattere");
  }

  const topItem = match.stack[match.stack.length - 1];
  if (!topItem || topItem.playerKey === playerKey) {
    throw new Error("Puoi controbattere solo una carta giocata dall'avversario");
  }

  const cost = 1;
  const mana = player.mana ?? 0;
  if (mana < cost) {
    throw new Error("Mana insufficiente per il Counter");
  }
  player.mana = mana - cost;

  player.hand = player.hand.filter(c => c.instanceId !== instanceId);

  // Push counter on stack without resolving immediately.
  match.stack.push({ card, playerKey, isCounter: true });

  // Priority goes to the owner of the item now under top.
  const previousTop = match.stack[match.stack.length - 2];
  match.stackPriority = previousTop.playerKey;
}