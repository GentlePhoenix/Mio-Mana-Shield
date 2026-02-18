// Utente loggato: da sessionStorage (impostato da index dopo login) - coerenza con GamePage e altre pagine
const currentUser = JSON.parse(sessionStorage.getItem('manaShieldUser') || 'null');
if (!currentUser) {
    window.location.href = "index.html";
} else {
    function formatNumber(n) {
        return Number(n).toLocaleString('en-US');
    }
    function updatePlayerProfileUI() {
        const u = JSON.parse(sessionStorage.getItem('manaShieldUser') || 'null') || currentUser;
        document.getElementById('player-username').textContent = u.username || '';
        document.getElementById('player-league').textContent = 'League: ' + (u.league || 'Wood');
        document.getElementById('player-ranking').textContent = 'Rank: #' + formatNumber(u.rank != null ? u.rank : 0);
        const coinValueEl = document.getElementById('coin-value');
        if (coinValueEl) {
            const gold = u.goldCoins != null ? u.goldCoins : 0;
            coinValueEl.textContent = formatNumber(gold);
        }
    }
    currentUser.unlockedDecks = Array.isArray(currentUser.unlockedDecks) ? currentUser.unlockedDecks : [];
    updatePlayerProfileUI();
    // Refresh dati utente dal server per league/rank/coins aggiornati (coerenza con GamePage e resto del sito)
    (async function refreshUserProfile() {
        if (!currentUser.id) return;
        try {
            const res = await fetch('http://localhost:3000/api/users/' + encodeURIComponent(currentUser.id));
            const data = await res.json();
            if (data && data.success && data.user) {
                Object.assign(currentUser, data.user);
                sessionStorage.setItem('manaShieldUser', JSON.stringify(currentUser));
                updatePlayerProfileUI();
            }
        } catch (_) { /* usa dati da sessionStorage */ }
    })();
}

// navigation buttons
/*
document.getElementById('profile-btn').addEventListener('click', () => {
    window.location.href = "ProfilePage.html";
});

document.getElementById('leaderboard-btn').addEventListener('click', () => {
    window.location.href = "LeaderboardPage.html";
}); 
*/

document.getElementById('player-avatar-slot').addEventListener('click', () => {
    window.location.href = "UserPage.html";
});

document.getElementById('shop-btn').addEventListener('click', () => {
    window.location.href = "ShopPage.html";
});

// Deck selezionato di default: mostra la selezione luminosa ciano
const defaultDeckImg = document.getElementById('1');
if (defaultDeckImg) defaultDeckImg.classList.add('selected');

function getSelectedDeckId() {
    const selected = document.querySelector(".deck-slot-wrapper .selectable-deck-image.selected")
        || document.querySelector(".selectable-deck-image.selected");
    const deckId = selected ? selected.id : (localStorage.getItem('selectedDeckId') || localStorage.getItem('factionId') || '1');
    localStorage.setItem("selectedDeckId", deckId);
    localStorage.setItem("factionId", deckId);
    return deckId;
}

const lobbyState = {
    socket: null,
    lobbies: [],
    myLobbyId: null,
    searchTerm: '',
    connected: false
};

function setLobbyStatus(message) {
    const statusEl = document.getElementById('lobby-status-message');
    if (statusEl) statusEl.textContent = message;
}

function renderLobbyList() {
    const container = document.getElementById('lobby-list');
    if (!container) return;
    container.innerHTML = '';

    const search = lobbyState.searchTerm.trim().toLowerCase();
    const filtered = lobbyState.lobbies.filter((lobby) => {
        if (!search) return true;
        const host = (lobby.hostUsername || '').toLowerCase();
        return host.includes(search);
    });

    if (filtered.length === 0) {
        const emptyEl = document.createElement('div');
        emptyEl.className = 'lobby-empty';
        emptyEl.textContent = 'No available lobbies';
        container.appendChild(emptyEl);
        return;
    }

    filtered.forEach((lobby) => {
        const isMine = String(lobby.hostUserId) === String(currentUser?.id);
        const item = document.createElement('div');
        item.className = 'lobby-item';

        const info = document.createElement('div');
        info.className = 'lobby-item-main';
        const hostEl = document.createElement('span');
        hostEl.className = 'lobby-item-name';
        hostEl.textContent = `${lobby.hostUsername || 'Unknown'}'s Lobby`;
        const metaEl = document.createElement('span');
        metaEl.className = 'lobby-item-meta';
        const isPrivate = String(lobby.visibility || 'public') === 'private';
        metaEl.textContent = isPrivate ? 'PRIVATE - CODE REQUIRED' : 'PUBLIC - OPEN';
        info.appendChild(hostEl);
        info.appendChild(metaEl);

        const joinBtn = document.createElement('button');
        joinBtn.className = 'lobby-btn-join';
        joinBtn.textContent = isMine ? 'Your Lobby' : 'Join';
        joinBtn.disabled = isMine;
        joinBtn.addEventListener('click', () => {
            if (!lobbyState.socket || !lobbyState.connected) return;
            const deckId = getSelectedDeckId();
            const codeInput = document.getElementById('lobby-code-input');
            const accessCode = String(codeInput?.value || '').trim().toUpperCase();
            setLobbyStatus(`Joining ${lobby.hostUsername}'s lobby...`);
            lobbyState.socket.emit('joinLobby', {
                lobbyId: lobby.id,
                user: currentUser,
                deckId,
                accessCode
            });
        });

        item.appendChild(info);
        item.appendChild(joinBtn);
        container.appendChild(item);
    });
}

function ensureLobbySocket() {
    if (lobbyState.socket || typeof io !== 'function') return;
    lobbyState.socket = io("http://localhost:3000");

    lobbyState.socket.on('connect', () => {
        lobbyState.connected = true;
        lobbyState.socket.emit('requestLobbies');
    });

    lobbyState.socket.on('disconnect', () => {
        lobbyState.connected = false;
    });

    lobbyState.socket.on('lobbyCreated', (lobby) => {
        lobbyState.myLobbyId = lobby?.id || null;
        const visibility = String(lobby?.visibility || 'public');
        if (visibility === 'private' && lobby?.accessCode) {
            setLobbyStatus(`Private lobby created. Code: ${lobby.accessCode}. Share it to let another player join.`);
        } else {
            setLobbyStatus(`Lobby ${visibility.toUpperCase()} created. Waiting for another player...`);
        }
    });

    lobbyState.socket.on('lobbiesUpdated', (lobbies) => {
        lobbyState.lobbies = Array.isArray(lobbies) ? lobbies : [];
        renderLobbyList();
    });

    lobbyState.socket.on('matchFound', (matchId) => {
        if (!matchId) return;
        localStorage.setItem('pendingMatchId', String(matchId));
        window.location.href = "GamePage.html";
    });

    lobbyState.socket.on('error', ({ message }) => {
        if (message) setLobbyStatus(message);
    });
}

function openLobbyBanner() {
    ensureLobbySocket();
    getSelectedDeckId();
    const overlay = document.getElementById('lobby-overlay');
    const banner = document.getElementById('lobby-banner');
    if (overlay) overlay.classList.remove('hidden');
    if (banner) banner.classList.remove('hidden');
    if (lobbyState.socket && lobbyState.connected) {
        lobbyState.socket.emit('requestLobbies');
    }
    setLobbyStatus('Create a lobby or join one from the list.');
}

function closeLobbyBanner() {
    const overlay = document.getElementById('lobby-overlay');
    const banner = document.getElementById('lobby-banner');
    if (overlay) overlay.classList.add('hidden');
    if (banner) banner.classList.add('hidden');
}

document.getElementById('play-btn').addEventListener('click', () => {
    openLobbyBanner();
});

document.getElementById('roulette-btn').addEventListener('click', () => {
    window.location.href = "RoulettePage.html";
});

document.getElementById('create-public-lobby-btn').addEventListener('click', () => {
    if (!lobbyState.socket || !lobbyState.connected) {
        setLobbyStatus('Lobby server not connected.');
        return;
    }
    const deckId = getSelectedDeckId();
    lobbyState.socket.emit('createLobby', {
        user: currentUser,
        deckId,
        visibility: 'public'
    });
});

document.getElementById('create-private-lobby-btn').addEventListener('click', () => {
    if (!lobbyState.socket || !lobbyState.connected) {
        setLobbyStatus('Lobby server not connected.');
        return;
    }
    const deckId = getSelectedDeckId();
    lobbyState.socket.emit('createLobby', {
        user: currentUser,
        deckId,
        visibility: 'private'
    });
});

document.getElementById('lobby-search-input').addEventListener('input', (event) => {
    lobbyState.searchTerm = String(event.target?.value || '');
    renderLobbyList();
});

document.getElementById('lobby-code-input').addEventListener('input', (event) => {
    const value = String(event.target?.value || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    event.target.value = value;
});

document.getElementById('close-lobby-btn').addEventListener('click', () => {
    if (lobbyState.socket && lobbyState.myLobbyId) {
        lobbyState.socket.emit('cancelLobby');
        lobbyState.myLobbyId = null;
    }
    closeLobbyBanner();
});

document.getElementById('lobby-overlay').addEventListener('click', (event) => {
    if (event.target.id === 'lobby-overlay') {
        if (lobbyState.socket && lobbyState.myLobbyId) {
            lobbyState.socket.emit('cancelLobby');
            lobbyState.myLobbyId = null;
        }
        closeLobbyBanner();
    }
});

/*
document.getElementById('logout-btn').addEventListener('click', () => {
    window.location.href = "LoginPage.html";
});
*/

const music = document.getElementById("bg-music");

function startOrContinueMusic() {
    if (!music) return;
    
    // Usa il volume salvato o il default
    const savedVolume = localStorage.getItem('musicVolume');
    music.volume = savedVolume !== null ? savedVolume / 100 : 0.35;
    
    // Riprendi dal tempo salvato se esiste, altrimenti inizia da capo
    const savedTime = sessionStorage.getItem('musicCurrentTime');
    if (savedTime !== null) {
        music.currentTime = parseFloat(savedTime);
    } else {
        music.currentTime = 0;
    }
    
    const playPromise = music.play();
    // Gestione autoplay bloccato
    if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
            // Autoplay bloccato, riproveremo al primo input utente
        });
    }
}

// Salva il tempo corrente della musica prima di navigare
window.addEventListener('beforeunload', () => {
    if (lobbyState.socket && lobbyState.myLobbyId) {
        lobbyState.socket.emit('cancelLobby');
        lobbyState.myLobbyId = null;
    }
    if (music && !music.paused) {
        sessionStorage.setItem('musicCurrentTime', music.currentTime.toString());
        sessionStorage.setItem('musicWasPlaying', 'true');
    }
});

// Avvia o continua la musica quando la pagina viene caricata
startOrContinueMusic();

// Riprendi anche quando la pagina diventa visibile (se l'utente torna alla tab)
document.addEventListener("visibilitychange", () => {
    if (!document.hidden && music && music.paused) {
        const savedTime = sessionStorage.getItem('musicCurrentTime');
        if (savedTime !== null) {
            music.currentTime = parseFloat(savedTime);
        }
        music.play().catch(() => {});
    }
});

// Salva il tempo corrente periodicamente mentre la musica suona
setInterval(() => {
    if (music && !music.paused && !music.ended) {
        sessionStorage.setItem('musicCurrentTime', music.currentTime.toString());
    }
}, 500); // Salva ogni 500ms

// Riprova al primo input utente se l'autoplay è bloccato
["pointerdown", "keydown", "touchstart"].forEach((evt) => {
    window.addEventListener(evt, () => {
        if (music && music.paused) {
            startOrContinueMusic();
        }
    }, { once: true });
});

// Applica i deck sbloccati dall'utente (db/sessionStorage) e rendili selezionabili
function applyUnlockedDecksFromUser() {
    if (!currentUser || !Array.isArray(currentUser.unlockedDecks)) return;
    const unlocked = currentUser.unlockedDecks.map((id) => String(id));
    document.querySelectorAll('.deck-slot-wrapper[data-deck-id]').forEach((wrapper) => {
        const id = wrapper.getAttribute('data-deck-id');
        if (id && unlocked.includes(String(id))) {
            wrapper.setAttribute('data-unlocked', 'true');
            wrapper.classList.remove('deck-slot-locked');
            const lockOverlay = wrapper.querySelector('.lock-overlay');
            if (lockOverlay) lockOverlay.remove();
            const img = wrapper.querySelector('.deck-slot-image');
            if (img) {
                img.classList.add('selectable-deck-image');
                img.id = id;
            }
        }
    });
}

function setupDeckSelection() {
    const cards = document.querySelectorAll('.selectable-deck-image');
    cards.forEach(card => {
        card.addEventListener('click', () => {
            cards.forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            const deckId = card.id || '1';
            localStorage.setItem('selectedDeckId', deckId);
            localStorage.setItem('factionId', deckId);
        });
    });
    document.querySelectorAll('.deck-slot-locked').forEach(wrapper => {
        wrapper.addEventListener('click', () => {
            const unlocked = wrapper.getAttribute('data-unlocked') === 'true';
            if (!unlocked) {
                const deckName = wrapper.getAttribute('data-deck-name') || 'Questo deck';
                alert(deckName + ' è bloccato. Potrai sbloccarlo in futuro acquistandolo con Gold Coins!');
            }
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    applyUnlockedDecksFromUser();
    setupDeckSelection();
    // Ripristina la selezione salvata (da MainPage o da ShopPageDecks)
    const savedDeckId = localStorage.getItem('selectedDeckId') || localStorage.getItem('factionId') || '1';
    const savedImg = document.getElementById(savedDeckId);
    document.querySelectorAll('.selectable-deck-image').forEach(c => c.classList.remove('selected'));
    if (savedImg && savedImg.classList.contains('selectable-deck-image')) {
        savedImg.classList.add('selected');
    } else {
        const defaultDeckImg = document.getElementById('1');
        if (defaultDeckImg) defaultDeckImg.classList.add('selected');
    }
});

// DONATE BANNER
function openDonateBanner() {
    const overlay = document.getElementById("donate-overlay");
    const banner = document.getElementById("donate-banner");
    if (overlay) overlay.classList.remove("hidden");
    if (banner) banner.classList.remove("hidden");
}

function closeDonateBanner() {
    const overlay = document.getElementById("donate-overlay");
    const banner = document.getElementById("donate-banner");
    if (overlay) overlay.classList.add("hidden");
    if (banner) banner.classList.add("hidden");
}

// Apri il banner quando si clicca sul pulsante donate
document.getElementById('donate-btn').addEventListener('click', () => {
    openDonateBanner();
});

// Chiudi il banner
document.getElementById('close-donate-btn').addEventListener('click', () => {
    closeDonateBanner();
});

// Chiudi anche cliccando sull'overlay
document.getElementById('donate-overlay').addEventListener('click', (e) => {
    if (e.target.id === 'donate-overlay') {
        closeDonateBanner();
    }
});

// Azioni dei bottoni DONATE e EMAIL-US
document.getElementById('donate-action-btn').addEventListener('click', () => {
    // Qui puoi aggiungere la logica per la donazione
    alert("Redirecting to donation page...");
    // window.location.href = "https://your-donation-link.com";
});

document.getElementById('email-us-btn').addEventListener('click', () => {
    // Qui puoi aggiungere la logica per l'email
    window.location.href = "mailto:support@manashield.com?subject=Contact from Mana Shield";
});

// COIN BANNER
function openCoinBanner() {
    const overlay = document.getElementById("coin-overlay");
    const banner = document.getElementById("coin-banner");
    if (overlay) overlay.classList.remove("hidden");
    if (banner) banner.classList.remove("hidden");
}

function closeCoinBanner() {
    const overlay = document.getElementById("coin-overlay");
    const banner = document.getElementById("coin-banner");
    if (overlay) overlay.classList.add("hidden");
    if (banner) banner.classList.add("hidden");
}

// Apri il banner quando si clicca sulla coin
document.getElementById('coin').addEventListener('click', () => {
    openCoinBanner();
});

// Chiudi il banner
document.getElementById('close-coin-btn').addEventListener('click', () => {
    closeCoinBanner();
});

// Chiudi anche cliccando sull'overlay
document.getElementById('coin-overlay').addEventListener('click', (e) => {
    if (e.target.id === 'coin-overlay') {
        closeCoinBanner();
    }
});

// Azioni dei gold packs nel coin banner
const coinPackMessages = {
    'coin-pack-1': "You've bought a Pile of Gold Coins!",
    'coin-pack-2': "You've bought a Pouch Full of Gold Coins!",
    'coin-pack-3': "You've bought a Small Chest Full of Gold Coins!",
    'coin-pack-4': "You've bought a Medium Chest Full of Gold Coins!",
    'coin-pack-5': "You've bought a Large Chest Full of Gold Coins!",
    'coin-pack-6': "You've bought a Supreme Chest Full of Gold Coins!"
};

for (let i = 1; i <= 6; i++) {
    const packId = `coin-pack-${i}`;
    const packElement = document.getElementById(packId);
    if (packElement) {
        packElement.addEventListener('click', () => {
            // Qui puoi aggiungere la logica per l'acquisto
            alert(coinPackMessages[packId]);
            // closeCoinBanner(); // Opzionale: chiudi il banner dopo l'acquisto
        });
    }
}

// SETTINGS BANNER
function openSettingsBanner() {
    const overlay = document.getElementById("settings-overlay");
    const banner = document.getElementById("settings-banner");
    if (overlay) overlay.classList.remove("hidden");
    if (banner) banner.classList.remove("hidden");
    
    // Sincronizza i valori dei controlli con lo stato attuale
    const currentMusicVolume = Math.round(music.volume * 100);
    musicVolumeSlider.value = currentMusicVolume;
    musicVolumeValue.textContent = currentMusicVolume + '%';
    musicVolumeSlider.style.setProperty('--volume-percent', currentMusicVolume + '%');
    
    const savedSfxVolume = localStorage.getItem('sfxVolume') || 50;
    sfxVolumeSlider.value = savedSfxVolume;
    sfxVolumeValue.textContent = savedSfxVolume + '%';
    sfxVolumeSlider.style.setProperty('--volume-percent', savedSfxVolume + '%');
}

function closeSettingsBanner() {
    const overlay = document.getElementById("settings-overlay");
    const banner = document.getElementById("settings-banner");
    if (overlay) overlay.classList.add("hidden");
    if (banner) banner.classList.add("hidden");
}

// Apri il banner quando si clicca sul pulsante settings
document.getElementById('settings-btn').addEventListener('click', () => {
    openSettingsBanner();
});

// Chiudi il banner
document.getElementById('close-settings-btn').addEventListener('click', () => {
    closeSettingsBanner();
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

// Chiudi anche cliccando sull'overlay
document.getElementById('settings-overlay').addEventListener('click', (e) => {
    if (e.target.id === 'settings-overlay') {
        closeSettingsBanner();
    }
});

// VOLUME CONTROLS
const musicVolumeSlider = document.getElementById('music-volume');
const musicVolumeValue = document.getElementById('music-volume-value');
const sfxVolumeSlider = document.getElementById('sfx-volume');
const sfxVolumeValue = document.getElementById('sfx-volume-value');

// Carica le impostazioni salvate o usa i default
function loadSettings() {
    const savedMusicVolume = localStorage.getItem('musicVolume');
    const savedSfxVolume = localStorage.getItem('sfxVolume');
    
    if (savedMusicVolume !== null) {
        musicVolumeSlider.value = savedMusicVolume;
        updateMusicVolume(parseInt(savedMusicVolume));
    } else {
        musicVolumeSlider.value = 35;
        updateMusicVolume(35); // Default 35%
    }
    
    if (savedSfxVolume !== null) {
        sfxVolumeSlider.value = savedSfxVolume;
        updateSfxVolume(parseInt(savedSfxVolume));
    } else {
        sfxVolumeSlider.value = 50;
        updateSfxVolume(50); // Default 50%
    }
}

// Aggiorna il volume della musica
function updateMusicVolume(value) {
    const volume = value / 100;
    music.volume = volume;
    musicVolumeValue.textContent = value + '%';
    musicVolumeSlider.style.setProperty('--volume-percent', value + '%');
}

// Aggiorna il volume degli effetti sonori
function updateSfxVolume(value) {
    // Qui puoi aggiungere la logica per controllare il volume degli effetti sonori
    // Per ora salviamo solo il valore
    sfxVolumeValue.textContent = value + '%';
    sfxVolumeSlider.style.setProperty('--volume-percent', value + '%');
}

// Event listeners per i controlli di volume
musicVolumeSlider.addEventListener('input', (e) => {
    const value = parseInt(e.target.value);
    updateMusicVolume(value);
});

sfxVolumeSlider.addEventListener('input', (e) => {
    const value = parseInt(e.target.value);
    updateSfxVolume(value);
});

// Carica le impostazioni all'avvio
loadSettings();

// Azioni dei bottoni SETTINGS
document.getElementById('settings-action-btn').addEventListener('click', () => {
    // Salva le impostazioni nel localStorage
    localStorage.setItem('musicVolume', musicVolumeSlider.value);
    localStorage.setItem('sfxVolume', sfxVolumeSlider.value);
    alert("Settings saved!");
    // closeSettingsBanner();
});

document.getElementById('reset-settings-btn').addEventListener('click', () => {
    if (confirm("Are you sure you want to reset all settings?")) {
        // Reset ai valori di default
        musicVolumeSlider.value = 35;
        sfxVolumeSlider.value = 50;
        updateMusicVolume(35);
        updateSfxVolume(50);
        localStorage.removeItem('musicVolume');
        localStorage.removeItem('sfxVolume');
        alert("Settings reset to default!");
        // closeSettingsBanner();
    }
});
