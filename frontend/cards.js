/**
 * cards.js - Funzioni riutilizzabili per mostrare le carte
 */

const CARDS_API_URL = "http://localhost:3000/cards";
const UPLOADS_PATH = "http://localhost:3000/uploads";

/**
 * Crea un elemento DOM per una singola carta
 * @param {Object} card - Oggetto carta dal backend
 * @returns {HTMLElement} div.card
 */
export function createCardElement(card) {
    const cardDiv = document.createElement("div");
    cardDiv.classList.add("card");

    // Background
    if(card.background) {
        const bgImg = document.createElement("img");
        bgImg.src = card.background.replace('../frontend/assets', UPLOADS_PATH);
        bgImg.classList.add("background");
        cardDiv.appendChild(bgImg);
    }

    // Immagine principale
    if(card.image) {
        const img = document.createElement("img");
        img.src = card.image.replace('../frontend/assets', UPLOADS_PATH);
        img.classList.add("image");
        cardDiv.appendChild(img);
    }

    // Info generali
    const infoDiv = document.createElement("div");
    infoDiv.classList.add("info");
    infoDiv.innerHTML = `
        <h3>${card.name}</h3>
        <p>Tipo: ${card.type}</p>
    `;

    // Statistiche per creature
    if(card.type === "creatures") {
        const statsDiv = document.createElement("div");
        statsDiv.classList.add("stats");
        statsDiv.innerHTML = `<span>Power: ${card.power}</span> <span>Life: ${card.life}</span>`;
        infoDiv.appendChild(statsDiv);
    }

    cardDiv.appendChild(infoDiv);
    return cardDiv;
}

/**
 * Mostra una lista di carte in un container
 * @param {Array} cards - Array di oggetti carta
 * @param {HTMLElement} container - Elemento dove appendere le carte
 */
export function displayCards(cards, container) {
    container.innerHTML = "";
    cards.forEach(card => container.appendChild(createCardElement(card)));
}

/**
 * Recupera tutte le carte dal backend
 * @returns {Promise<Array>} array di carte
 */
export async function fetchCards() {
    try {
        const response = await fetch(CARDS_API_URL);
        const cards = await response.json();
        return cards;
    } catch (error) {
        console.error("Errore nel caricamento delle carte:", error);
        return [];
    }
}

/**
 * Recupera una carta per ID
 * @param {string|number} id
 * @returns {Promise<Object|null>} carta o null se non trovata
 */
export async function fetchCardById(id) {
    const cards = await fetchCards();
    return cards.find(c => c.id == id) || null;
}
