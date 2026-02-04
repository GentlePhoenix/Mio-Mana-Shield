/**
 * Ritorna true se la carta ha l'abilità "agility" (nella descrizione/effetto).
 * Agility permette alla creatura di attaccare nello stesso turno in cui è stata evocata.
 */
export function hasAgility(card) {
  if (!card) return false;
  const effect = (card.effect ?? "").toLowerCase();
  const description = (card.description ?? "").toLowerCase();
  return effect.includes("agility") || description.includes("agility");
}
