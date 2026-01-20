// Configurazione iniziale
const deck = [
    // Aggiungi qui altre carte...
];

// Selettori DOM
const playerHand = document.getElementById('player-hand');
const playerBattlefield = document.getElementById('player-battlefield-area');
const playerDeck = document.getElementById('player-deck');

/**
 * Funzione per Pescare una carta
 */
function drawCard() {
    // Creiamo l'elemento immagine della carta
    const cardImg = document.createElement('img');
    cardImg.src = "assets/mana-shield-card-back.png"; // Inizia coperta o usa una logica per la faccia
    cardImg.classList.add('card-back', 'clickable');

    // Aggiungiamo l'evento click per GIOCARE la carta
    cardImg.addEventListener('click', () => {
        playCard(cardImg);
    });

    // Aggiungiamo alla mano con una piccola animazione
    playerHand.appendChild(cardImg);
    console.log("Carta pescata!");
}

/**
 * Funzione per Giocare una carta dalla mano al campo
 */
function playCard(cardElement) {
    // Rimuoviamo la classe 'clickable' perché una volta in campo ha regole diverse
    cardElement.classList.remove('clickable');

    // Spostiamo l'elemento nel campo di battaglia
    playerBattlefield.appendChild(cardElement);

    // Possiamo aggiungere un effetto sonoro o visivo qui
    cardElement.style.transform = "scale(1.2)";
    setTimeout(() => cardElement.style.transform = "scale(1)", 200);
}

// Evento sul mazzo per pescare quando cliccato
playerDeck.addEventListener('click', drawCard);

// Peschiamo 7 carte all'inizio per testare
for (let i = 0; i < 7; i++) {
    drawCard();
}

// Background music
const music = document.getElementById("bg-music");

music.play();