/**
 * Fisher-Yates shuffle
 * @param {Array} array - array da mischiare in-place
 * @returns {Array} array mischiato
 */
export function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    // scegli un indice casuale tra 0 e i
    const j = Math.floor(Math.random() * (i + 1));
    // scambia array[i] e array[j]
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}
