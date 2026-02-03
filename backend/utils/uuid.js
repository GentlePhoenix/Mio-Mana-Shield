/**
 * Genera un UUID v4
 * @returns {string} UUID casuale
 */
export function uuid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0; // numero casuale 0-15
    const v = c === 'x' ? r : (r & 0x3 | 0x8); // v=rand per y
    return v.toString(16);
  });
}
