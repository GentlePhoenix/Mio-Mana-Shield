import { nextPhase } from "../turn.engine.js";

const HAND_LIMIT = 7;

/**
 * Force the active player to discard a card from their hand.
 * Used when the player ends their turn with more than HAND_LIMIT cards.
 */
export function discardFromHand(match, playerKey, instanceId) {
  const player = match.players[playerKey];
  if (!player) {
    throw new Error("Invalid player");
  }

  // Only allow discards in the context of a pending hand-size check
  if (!match.pendingDiscard || match.pendingDiscard.playerKey !== playerKey) {
    throw new Error("You are not required to discard right now");
  }

  const index = player.hand.findIndex((c) => String(c.instanceId) === String(instanceId));
  if (index === -1) {
    throw new Error("Card not found in hand");
  }

  const [card] = player.hand.splice(index, 1);
  card.zone = "graveyard";
  player.graveyard.push(card);

  // If the player is now at or below the hand limit, clear the pending state
  // and automatically advance the turn if we are in the end phase.
  if (player.hand.length <= HAND_LIMIT) {
    match.pendingDiscard = null;

    if (match.phase === "end" && match.turn === playerKey) {
      nextPhase(match);
    }
  }
}


