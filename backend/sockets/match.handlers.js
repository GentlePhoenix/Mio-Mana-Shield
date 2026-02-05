import { matches } from "../game/matches.store.js";
import { getPlayerView } from "../game/view/playerView.js";

import { playCard } from "../game/actions/playCard.js";
import { attack } from "../game/actions/attack.js";
import { attackShield } from "../game/actions/attackShield.js";
import { chooseBlocker } from "../game/actions/chooseBlocker.js";
import { resolveBrokenShield } from "../game/actions/resolveBrokenShield.js";
import { sacrificeCardForMana } from "../game/actions/sacrificeCardForMana.js";
import { playCounter } from "../game/actions/playCounter.js";
import { resolveStack } from "../game/actions/resolveStack.js";
import { nextPhase } from "../game/turn.engine.js";
import { surrender } from "../game/actions/surrender.js";
import { discardFromHand } from "../game/actions/discardFromHand.js";

export default function registerMatchHandlers(io, socket) {

  /**
   * Helper: trova match + playerKey
   */
  function getContext(matchId) {
    const match = matches.get(matchId);
    if (!match) throw new Error("Match not found");

    const playerKey =
      match.players.p1.socketId === socket.id ? "p1" :
      match.players.p2.socketId === socket.id ? "p2" :
      null;

    if (!playerKey) throw new Error("Not part of this match");

    return { match, playerKey };
  }

  /**
   * Invia stato aggiornato a entrambi i player
   */
  function broadcastState(match) {
    for (const key of ["p1", "p2"]) {
      const player = match.players[key];
      io.to(player.socketId).emit(
        "matchState",
        getPlayerView(match, key)
      );
    }
  }

  /**
   * ▶ PLAY CARD
   */
  socket.on("playCard", ({ matchId, instanceId, targets }) => {
    try {
      const { match, playerKey } = getContext(matchId);

      playCard(match, playerKey, instanceId, targets);

      broadcastState(match);
    } catch (err) {
      socket.emit("error", { message: String(err) });
    }
  });

  /**
   * ▶ ATTACK
   */
  socket.on("attack", ({ matchId, attackers }) => {
    try {
      const { match, playerKey } = getContext(matchId);

      attack(match, playerKey, attackers);

      broadcastState(match);

      if (match.status === "finished") {
        io.to(match.roomId).emit("gameOver", { winner: match.winner });
        matches.delete(match.id);
      }
    } catch (err) {
      socket.emit("error", { message: String(err) });
    }
  });

  /**
   * ▶ ATTACK SHIELD (one creature targets one opponent shield)
   */
  socket.on("attackShield", ({ matchId, attackerInstanceId, targetShieldInstanceId }) => {
    try {
      const { match, playerKey } = getContext(matchId);

      attackShield(match, playerKey, attackerInstanceId, targetShieldInstanceId);

      broadcastState(match);
    } catch (err) {
      socket.emit("error", { message: String(err) });
    }
  });

  /**
   * ▶ CHOOSE BLOCKER (difensore: sceglie una creatura con cui bloccare o passa)
   */
  socket.on("chooseBlocker", ({ matchId, blockerInstanceId }) => {
    try {
      const { match, playerKey } = getContext(matchId);

      chooseBlocker(match, playerKey, blockerInstanceId ?? null);

      broadcastState(match);
    } catch (err) {
      socket.emit("error", { message: String(err) });
    }
  });

  /**
   * ▶ RESOLVE BROKEN SHIELD (difensore: gioca gratis o aggiungi alla mano)
   */
  socket.on("resolveBrokenShield", ({ matchId, choice, targets }) => {
    try {
      const { match, playerKey } = getContext(matchId);

      resolveBrokenShield(match, playerKey, choice, targets || []);

      broadcastState(match);
    } catch (err) {
      socket.emit("error", { message: String(err) });
    }
  });

  /**
   * ▶ SACRIFICE CARD FOR MANA (mana phase only)
   */
  socket.on("sacrificeCardForMana", ({ matchId, instanceId }) => {
    try {
      const { match, playerKey } = getContext(matchId);

      sacrificeCardForMana(match, playerKey, instanceId);

      // Passaggio automatico alla fase successiva (mana → main)
      nextPhase(match);

      broadcastState(match);
    } catch (err) {
      socket.emit("error", { message: String(err) });
    }
  });

  /**
   * ▶ PLAY COUNTER (nel turno avversario, con mana accumulato)
   */
  socket.on("playCounter", ({ matchId, instanceId }) => {
    try {
      const { match, playerKey } = getContext(matchId);

      playCounter(match, playerKey, instanceId);

      broadcastState(match);
    } catch (err) {
      socket.emit("error", { message: String(err) });
    }
  });

  /**
   * ▶ RESOLVE STACK (passa priorità: risolvi la carta sullo stack)
   */
  socket.on("resolveStack", ({ matchId }) => {
    try {
      const { match, playerKey } = getContext(matchId);

      resolveStack(match, playerKey);

      broadcastState(match);
    } catch (err) {
      socket.emit("error", { message: String(err) });
    }
  });

  /**
   * ▶ END PHASE
   */
  socket.on("endPhase", ({ matchId }) => {
    try {
      const { match, playerKey } = getContext(matchId);

      if (match.turn !== playerKey) {
        throw new Error("Not your turn");
      }

      // If there is an active hand-size discard requirement for this player,
      // they must finish discarding before they can try to end the phase again.
      if (match.pendingDiscard && match.pendingDiscard.playerKey === playerKey) {
        const player = match.players[playerKey];
        if (player && player.hand.length > 7) {
          throw new Error("You must discard down to 7 cards before ending your turn.");
        }
      }

      if (match.pendingBrokenShield) {
        throw new Error("The defender must resolve the broken shield first (play for free or add to hand).");
      }

      if (match.pendingBlockerChoice) {
        throw new Error("The defender must choose a blocker or pass first.");
      }

      if (match.stack && match.stack.length > 0) {
        throw new Error("The opponent must respond to the stack first (counter or resolve).");
      }

      const activePlayer = match.players[playerKey];
      const HAND_LIMIT = 7;

      // At the very end of the turn (phase === "end"), if the active player
      // has more than HAND_LIMIT cards in hand, start a forced discard step
      // instead of immediately passing the turn.
      if (match.phase === "end" && activePlayer.hand.length > HAND_LIMIT) {
        match.pendingDiscard = {
          playerKey,
          handLimit: HAND_LIMIT
        };

        broadcastState(match);
        return;
      }

      nextPhase(match);

      broadcastState(match);
    } catch (err) {
      socket.emit("error", { message: String(err) });
    }
  });

  /**
   * ▶ SURRENDER
   */
  socket.on("surrender", ({ matchId }) => {
    try {
      const { match, playerKey } = getContext(matchId);

      surrender(match, playerKey);

      io.to(match.roomId).emit("gameOver", {
        winner: match.winner
      });

      matches.delete(match.id);
    } catch (err) {
      socket.emit("error", { message: String(err) });
    }
  });

  /**
   * ▶ DISCARD FROM HAND (forced when above hand-size limit at end of turn)
   */
  socket.on("discardFromHand", ({ matchId, instanceId }) => {
    try {
      const { match, playerKey } = getContext(matchId);

      discardFromHand(match, playerKey, instanceId);

      broadcastState(match);
    } catch (err) {
      socket.emit("error", { message: String(err) });
    }
  });

  /**
   * ▶ RECONNECT
   */
  socket.on("reconnectMatch", ({ matchId, userId }) => {
    try {
      // SECURITY: Do not trust userId from client. Require a session/token and
      // verify the socket owns that user before allowing reconnection.
      const match = matches.get(matchId);
      if (!match) throw new Error("Match not found");

      const playerKey =
        match.players.p1.userId === userId ? "p1" :
        match.players.p2.userId === userId ? "p2" :
        null;

      if (!playerKey) throw new Error("User not in match");

      match.players[playerKey].socketId = socket.id;

      socket.emit(
        "matchState",
        getPlayerView(match, playerKey)
      );
    } catch (err) {
      socket.emit("error", { message: String(err) });
    }
  });

  /**
   * ▶ DISCONNECT
   */
  socket.on("disconnect", () => {
    for (const match of matches.values()) {
      const p1 = match.players.p1;
      const p2 = match.players.p2;

      if (p1.socketId === socket.id || p2.socketId === socket.id) {
        match.status = "waiting";
        match.disconnectedAt = Date.now();

        io.to(match.roomId).emit("opponentDisconnected");
      }
    }
  });
}
