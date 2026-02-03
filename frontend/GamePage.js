// =====================
// CONFIGURAZIONE
// =====================
const DECK_SIZE = 50;
let playerDeckCards = [];
let isShuffling = false;
const CARD_BACK_URL = 'assets/mana-shield-card-back.png';
const factionId = localStorage.getItem("factionId");

// Dati utente loggato (sessionStorage) - coerenza con login
const currentUser = JSON.parse(sessionStorage.getItem('manaShieldUser') || 'null');
if (!currentUser) {
    window.location.href = "index.html";
} else {
    const elUsername = document.getElementById('player-username');
    const elLeague = document.getElementById('player-league');
    const elRanking = document.getElementById('player-ranking');
    if (elUsername) elUsername.textContent = currentUser.username;
    if (elLeague) elLeague.textContent = 'League: ' + (currentUser.league || 'Wood');
    if (elRanking) elRanking.textContent = 'Rank: #' + (Number(currentUser.rank != null ? currentUser.rank : 0).toLocaleString('en-US'));
}

// =====================
// SELETTORI DOM
// =====================
const playerHand = document.getElementById('player-hand');
const playerBattlefield = document.getElementById('player-battlefield-area');
const playerShieldsArea = document.getElementById('player-shields-area');
const playerDeck = document.getElementById('player-deck');

// =====================
// SHUFFLE LOGICO (Fisher-Yates, ripetuto per mescolata migliore)
// =====================
function shuffleDeck(deck) {
    for (let pass = 0; pass < 3; pass++) {
        for (let i = deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [deck[i], deck[j]] = [deck[j], deck[i]];
        }
    }
}

// =====================
// SHUFFLE VISIVO
// =====================
function animateShuffleDeck() {
    return new Promise((resolve) => {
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
                resolve();
            }
        }, 350);
    });
}

// =====================
// PESCA 5 SCUDI (coperte)
// =====================
function drawShields() {
    const count = Math.min(5, playerDeckCards.length);
    for (let i = 0; i < count; i++) {
        const card = playerDeckCards.pop();
        const shieldEl = document.createElement('div');
        shieldEl.className = 'shield-card';
        shieldEl.dataset.cardId = card.id || i;
        const img = document.createElement('img');
        img.src = CARD_BACK_URL;
        img.alt = 'Scudo coperto';
        img.className = 'card-back';
        shieldEl.appendChild(img);
        playerShieldsArea.appendChild(shieldEl);
    }
    updateDeckCounter();
}

// =====================
// AVVIO PARTITA
// =====================
async function startGame() {
    try {
        await loadPlayerDeck();  // espande quantità e verifica che siano esattamente DECK_SIZE (50)
        shuffleDeck(playerDeckCards);
        await animateShuffleDeck();
        drawShields();           // 5 carte coperte negli scudi
        drawStartingHand();     // 7 carte scoperte in mano
        updateDeckCounter();
    } catch (err) {
        console.error(err);
        alert(err.message || "Errore nel caricamento del mazzo.");
    }
}

// =====================
// PESCA CARTA (scoperta, in mano)
// =====================
function drawCard() {
    if (isShuffling) return;
    if (playerDeckCards.length === 0) return;
    const card = playerDeckCards.pop();
    updateDeckCounter();

    const cardEl = document.createElement('div');
    cardEl.className = 'card card-in-hand';
    cardEl.style.backgroundImage = card.background ? `url(${card.background})` : '';
    cardEl.innerHTML = `
        <div class='cardContent'>
            <h3 class='cardTitle'>${card.name || ''}</h3>
            <img class="cardImage" src="${card.image || ''}" alt="${card.name || ''}" />
            <p class='cardDescription'>${card.effect || ''}</p>
            <div class='cardAttributes'>
                <p>${card.power || ''}</p>
                <p>${card.life || ''}</p>
            </div>
        </div>
    `;
    cardEl.classList.add('clickable');
    const playHandler = () => playCard(cardEl);
    cardEl.addEventListener('click', playHandler);
    cardEl._playHandler = playHandler;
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
/**
 * Espande le voci del mazzo (card + quantity) in un array di singole carte.
 * Ogni carta ripetuta tante volte quanto indicato in quantity.
 */
function expandDeckByQuantity(deckCards) {
    const expanded = [];
    for (const entry of deckCards) {
        const qty = Math.max(0, parseInt(entry.quantity, 10) || 0);
        const cardCopy = { ...entry };
        delete cardCopy.quantity;
        for (let i = 0; i < qty; i++) {
            expanded.push({ ...cardCopy });
        }
    }
    return expanded;
}

async function loadPlayerDeck() {
    const res = await fetch(`http://localhost:3000/decks/${factionId}`);
    if (!res.ok) throw new Error("Mazzo non caricabile");
    const deckCards = await res.json();
    const list = Array.isArray(deckCards) ? deckCards : [];

    // Espande le quantità: ogni carta ripetuta N volte → array di carte singole
    playerDeckCards = expandDeckByQuantity(list);

    const total = playerDeckCards.length;
    if (total !== DECK_SIZE) {
        console.error(`Il mazzo ha ${total} carte, richieste ${DECK_SIZE}. Controlla le quantità nel deck.`);
        throw new Error(`Il mazzo deve avere esattamente ${DECK_SIZE} carte (attualmente: ${total}). Modifica il mazzo nel Deck Creator.`);
    }
}

// =====================
// GIOCA CARTA (dalla mano al campo di combattimento, davanti agli scudi)
// =====================
function playCard(cardElement) {
    if (!cardElement.classList.contains('clickable')) return;
    cardElement.classList.remove('clickable', 'card-in-hand');
    if (cardElement._playHandler) cardElement.removeEventListener('click', cardElement._playHandler);
    playerBattlefield.appendChild(cardElement);
    cardElement.style.transform = 'scale(1.1)';
    setTimeout(() => { cardElement.style.transform = 'scale(1)'; }, 200);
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
const savedMusicVolume = localStorage.getItem('musicVolume');
music.volume = savedMusicVolume !== null ? savedMusicVolume / 100 : 0.35;
music.play();

// =====================
// EXIT MATCH
// =====================
document.getElementById('exit-match-btn').addEventListener('click', () => {
    if (confirm('Sei sicuro di voler uscire dalla partita?')) {
        window.location.href = 'MainPage.html';
    }
});

// =====================
// SETTINGS BANNER
// =====================
function openSettingsBanner() {
    const overlay = document.getElementById('settings-overlay');
    const banner = document.getElementById('settings-banner');
    if (overlay) overlay.classList.remove('hidden');
    if (banner) banner.classList.remove('hidden');
    const musicVolumeSlider = document.getElementById('music-volume');
    const musicVolumeValue = document.getElementById('music-volume-value');
    const sfxVolumeSlider = document.getElementById('sfx-volume');
    const sfxVolumeValue = document.getElementById('sfx-volume-value');
    if (musicVolumeSlider && musicVolumeValue) {
        const v = Math.round(music.volume * 100);
        musicVolumeSlider.value = v;
        musicVolumeValue.textContent = v + '%';
        musicVolumeSlider.style.setProperty('--volume-percent', v + '%');
    }
    if (sfxVolumeSlider && sfxVolumeValue) {
        const sv = localStorage.getItem('sfxVolume') || 50;
        sfxVolumeSlider.value = sv;
        sfxVolumeValue.textContent = sv + '%';
        sfxVolumeSlider.style.setProperty('--volume-percent', sv + '%');
    }
}

function closeSettingsBanner() {
    const overlay = document.getElementById('settings-overlay');
    const banner = document.getElementById('settings-banner');
    if (overlay) overlay.classList.add('hidden');
    if (banner) banner.classList.add('hidden');
}

document.getElementById('settings-btn').addEventListener('click', openSettingsBanner);
document.getElementById('close-settings-btn').addEventListener('click', closeSettingsBanner);
document.getElementById('settings-overlay').addEventListener('click', (e) => {
    if (e.target.id === 'settings-overlay') closeSettingsBanner();
});

const musicVolumeSlider = document.getElementById('music-volume');
const musicVolumeValue = document.getElementById('music-volume-value');
const sfxVolumeSlider = document.getElementById('sfx-volume');
const sfxVolumeValue = document.getElementById('sfx-volume-value');

if (musicVolumeSlider) {
    musicVolumeSlider.addEventListener('input', (e) => {
        const v = parseInt(e.target.value, 10);
        music.volume = v / 100;
        if (musicVolumeValue) musicVolumeValue.textContent = v + '%';
        musicVolumeSlider.style.setProperty('--volume-percent', v + '%');
    });
}
if (sfxVolumeSlider && sfxVolumeValue) {
    sfxVolumeSlider.addEventListener('input', (e) => {
        const v = e.target.value;
        sfxVolumeValue.textContent = v + '%';
        sfxVolumeSlider.style.setProperty('--volume-percent', v + '%');
    });
}

document.getElementById('settings-action-btn').addEventListener('click', () => {
    if (musicVolumeSlider) localStorage.setItem('musicVolume', musicVolumeSlider.value);
    if (sfxVolumeSlider) localStorage.setItem('sfxVolume', sfxVolumeSlider.value);
    alert('Impostazioni salvate!');
});

document.getElementById('reset-settings-btn').addEventListener('click', () => {
    if (confirm('Ripristinare le impostazioni predefinite?')) {
        if (musicVolumeSlider) {
            musicVolumeSlider.value = 35;
            music.volume = 0.35;
            musicVolumeSlider.style.setProperty('--volume-percent', '35%');
        }
        if (musicVolumeValue) musicVolumeValue.textContent = '35%';
        if (sfxVolumeSlider) {
            sfxVolumeSlider.value = 50;
            sfxVolumeSlider.style.setProperty('--volume-percent', '50%');
        }
        if (sfxVolumeValue) sfxVolumeValue.textContent = '50%';
        localStorage.removeItem('musicVolume');
        localStorage.removeItem('sfxVolume');
        alert('Impostazioni ripristinate.');
    }
});

document.getElementById('logout-btn').addEventListener('click', async () => {
    const user = JSON.parse(sessionStorage.getItem('manaShieldUser') || 'null');
    if (user && user.username) {
        try {
            await fetch('http://localhost:3000/api/logout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: user.username })
            });
        } catch (_) {}
    }
    sessionStorage.removeItem('manaShieldUser');
    sessionStorage.removeItem('manaShieldSessionId');
    window.location.href = 'index.html';
});
