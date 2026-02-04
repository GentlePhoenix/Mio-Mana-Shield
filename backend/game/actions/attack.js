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

  // validazione: le creature devono essere in campo
  const attackingCreatures = player.field.filter(
    c => attackers.includes(c.instanceId)
  );

  if (attackingCreatures.length !== attackers.length) {
    throw new Error("Some attackers are not valid");
  }

  attackingCreatures.forEach(c => {
    // Summoning sickness: evocata questo turno non può attaccare, a meno che non abbia Agility
    if (c.summoningSickness && !hasAgility(c)) {
      throw new Error("Creature cannot attack the turn it was played (summoning sickness). Agility allows attacking immediately.");
    }
    // Una creatura già tappata non può essere dichiarata nuovamente come attaccante
    if (c.tapped) {
      throw new Error("Creature is tapped and cannot attack.");
    }
    // DICHIARAZIONE ATTACCANTE: la creatura viene tappata
    c.tapped = true;
  });

  // Calcolo danni
  attackingCreatures.forEach(c => {
    // se ci sono blocker, logica futura
    // per ora tutte vanno al giocatore avversario
    enemy.life -= c.power;
  });

  // check game over
  if (enemy.life <= 0) {
    enemy.life = 0;
    match.winner = playerKey;
    match.status = "finished";
  }
}
