// =====================
// CONFIGURAZIONE
// =====================
let playerDeckCards = [];
let isShuffling = false;

// =====================
// SELETTORI DOM
// =====================
const playerHand = document.getElementById('player-hand');
const playerBattlefield = document.getElementById('player-battlefield-area');
const playerDeck = document.getElementById('player-deck');

// =====================
// SHUFFLE LOGICO
// =====================
function shuffleDeck(deck) {
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
}

// =====================
// SHUFFLE VISIVO
// =====================
async function animateShuffleDeck() {
    const deckImg = playerDeck.querySelector("img");
    isShuffling = true;

    let times = 6;
    const interval = setInterval(() => {
        deckImg.classList.add("shuffling");
        setTimeout(() => deckImg.classList.remove("shuffling"), 300);

        times--;
        if (times === 0) {
            clearInterval(interval);
            isShuffling = false;
            console.log("Mazzo mescolato!");
        }
    }, 350);
}

// =====================
// AVVIO PARTITA (FIX)
// =====================
async function startGame() {
    await loadPlayerDeck();            // ⬅ ORA ASPETTA
    await shuffleDeck(playerDeckCards);
    await animateShuffleDeck();
    setInterval(() => {
    updateDeckCounter();
    drawStartingHand();}, 400);
}

// =====================
// PESCA CARTA
// =====================
function drawCard() {
    if (isShuffling) return;
    if (playerDeckCards.length === 0) return;

    const card = playerDeckCards.pop();
    updateDeckCounter();

    const cardEl = document.createElement('div');
    cardEl.className = "card";
    cardEl.style.backgroundImage = `url(${card.background})`;
    cardEl.innerHTML = `
        <div class='cardContent'>
                <h3 class='cardTitle'>${card.name}</h3>
                <img class="cardImage" src="${card.image}" alt="${card.name}" />
                <p class='cardDescription'>${card.effect || ''}</p>
                <div class='cardAttributes'>
                <p >${card.power || ''}</p>
                <p >${card.life || ''}</p>
                </div>
            </div>
    `;
    

    cardEl.classList.add('clickable');

    cardEl.addEventListener('click', () => playCard(cardEl));
    playerHand.appendChild(cardEl);
}

// =====================
// CONTATORE MAZZO
// =====================
function updateDeckCounter() {
    const counter = playerDeck.querySelector(".deck-count");
    counter.textContent = playerDeckCards.length;
}

// =====================
// MANO INIZIALE
// =====================
function drawStartingHand() {
    for (let i = 0; i < 7; i++) {
        drawCard();
    }
}

// =====================
// CARICAMENTO MAZZO BACKEND
// =====================
async function loadPlayerDeck() {
    const res = await fetch(`http://localhost:3000/decks/2`);
    const cards = await res.json();

    // 🔁 Espande le quantità in copie reali
    playerDeckCards = cards.flatMap(card =>
        Array.from({ length: card.quantity }, () => ({
            id: card.id,
            name: card.name,
            image: card.image
        }))
    );
}

// =====================
// GIOCA CARTA
// =====================
function playCard(cardElement) {
    cardElement.classList.remove('clickable');
    playerBattlefield.appendChild(cardElement);

    cardElement.style.transform = "scale(1.2)";
    setTimeout(() => cardElement.style.transform = "scale(1)", 200);
}

// =====================
// EVENTI
// =====================
playerDeck.addEventListener('click', drawCard);

// =====================
// START
// =====================
startGame();

const music = document.getElementById("bg-music");
music.play();
