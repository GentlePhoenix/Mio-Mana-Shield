// Configurazione iniziale
let playerDeckCards = [];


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

function shuffleDeck(deck) {
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
}
function animateShuffleDeck() {
    const deckImg = playerDeck.querySelector("img");

    let times = 6;
    const interval = setInterval(() => {
        deckImg.classList.add("shuffling");
        setTimeout(() => deckImg.classList.remove("shuffling"), 300);

        times--;
        if (times === 0) {
            clearInterval(interval);
            console.log("Mazzo mescolato!");
        }
    }, 350);
}
function startGame() {
    loadPlayerDeck();          // carica carte
    shuffleDeck(playerDeckCards); // mescola logica
    animateShuffleDeck();      // anima visivamente

    updateDeckCounter();
    drawStartingHand();
}

/**
 * Funzione per Giocare una carta dalla mano al campo
 */
function drawCard() {
    if (playerDeckCards.length === 0) return;

    const card = playerDeckCards.pop(); // pesca dall'alto
    updateDeckCounter();

    const cardImg = document.createElement('img');
    cardImg.src = card.image;
    cardImg.classList.add('card-back', 'clickable');

    cardImg.addEventListener('click', () => playCard(cardImg));
    playerHand.appendChild(cardImg);
}
function updateDeckCounter() {
    const counter = playerDeck.querySelector(".deck-count");
    counter.textContent = playerDeckCards.length;
}
function drawStartingHand() {
    for (let i = 0; i < 7; i++) {
        drawCard();
    }
}

function loadPlayerDeck() {
    // Esempio: 38 carte
    playerDeckCards = Array.from({ length: 38 }, (_, i) => ({
        id: i,
        image: "assets/mana-shield-card-back.png"
    }));
}

// Evento sul mazzo per pescare quando cliccato
playerDeck.addEventListener('click', drawCard);

// Peschiamo 7 carte all'inizio per testare
for (let i = 0; i < 7; i++) {
    drawCard();
}

startGame();
// Background music
const music = document.getElementById("bg-music");

music.play();