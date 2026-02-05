// Dati utente loggato (sessionStorage) - coerenza con login
const currentUser = JSON.parse(sessionStorage.getItem('manaShieldUser') || 'null');
if (!currentUser) {
    window.location.href = "index.html";
} else {
    const elUsername = document.getElementById('player-username');
    const elLeague = document.getElementById('player-league');
    const elRanking = document.getElementById('player-ranking');
    const elCoinValue = document.getElementById('coin-value');
    if (elUsername) elUsername.textContent = currentUser.username;
    if (elLeague) elLeague.textContent = 'League: ' + (currentUser.league || 'Wood');
    if (elRanking) elRanking.textContent = 'Rank: #' + (Number(currentUser.rank != null ? currentUser.rank : 0).toLocaleString('en-US'));
    if (elCoinValue) elCoinValue.textContent = (currentUser.goldCoins != null ? currentUser.goldCoins : 0).toLocaleString('en-US');

    // Inizializza collezioni sbloccate se mancanti
    currentUser.unlockedAvatars = Array.isArray(currentUser.unlockedAvatars) ? currentUser.unlockedAvatars : [];
    currentUser.unlockedFrames = Array.isArray(currentUser.unlockedFrames) ? currentUser.unlockedFrames : [];
    currentUser.unlockedDecks = Array.isArray(currentUser.unlockedDecks) ? currentUser.unlockedDecks : [];
}

function applyUnlockedDecksFromUser() {
    if (!currentUser) return;
    const unlockedDecks = new Set((currentUser.unlockedDecks || []).map(id => String(id)));
    const deckWrappers = document.querySelectorAll('.deck-slot-wrapper[data-deck-id]');
    deckWrappers.forEach((wrapper) => {
        const deckId = String(wrapper.dataset.deckId || '');
        if (!deckId) return;
        if (unlockedDecks.has(deckId)) {
            wrapper.classList.remove('deck-slot-locked');
            wrapper.dataset.unlocked = 'true';
            const lockOverlay = wrapper.querySelector('.lock-overlay');
            if (lockOverlay) lockOverlay.remove();
        }
    });
}

// Salvataggio progressi utente (avatar/frame/deck sbloccati, ecc.)
async function saveUserProgress(partial) {
    if (!currentUser || currentUser.id == null) return;
    try {
        const res = await fetch('http://localhost:3000/api/users/' + encodeURIComponent(currentUser.id), {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(partial)
        });
        const data = await res.json();
        if (data && data.success && data.user) {
            Object.assign(currentUser, data.user);
            sessionStorage.setItem('manaShieldUser', JSON.stringify(currentUser));
        }
    } catch (e) {
        console.error('Errore salvataggio progressi utente:', e);
    }
}

document.getElementById('player-avatar-slot').addEventListener('click', () => {
    window.location.href = "UserPage.html";
});

document.getElementById('gold-packs').addEventListener('click', () => {
    window.location.href = "ShopPage.html";
});

document.getElementById('avatars').addEventListener('click', () => {
    window.location.href = "ShopPageAvatars.html";
});

document.getElementById('frames').addEventListener('click', () => {
    window.location.href = "ShopPageFrames.html";
});

document.getElementById('sleeves').addEventListener('click', () => {
    window.location.href = "ShopPageSleeves.html";
});

document.getElementById('decks').addEventListener('click', () => {
    window.location.href = "ShopPageDecks.html";
});

document.getElementById('singles').addEventListener('click', () => {
    window.location.href = "ShopPageSingles.html";
});

document.getElementById('shop-back-to-menu-btn').addEventListener('click', () => {
    window.location.href = "MainPage.html";
});

// NAV BAR SECTIONS
const navItems = document.querySelectorAll('.shop-nav-bar');

function setActiveShopTab(id) {
    navItems.forEach((el) => {
        const isActive = el.id === id;
        el.classList.toggle('selected', isActive);
        if (isActive) {
            el.setAttribute('aria-current', 'page');
        } else {
            el.removeAttribute('aria-current');
        }
    });
}

// sezione di default quando siamo sulla ShopPageDecks: "decks"
setActiveShopTab('decks');

// Gold packs sono solo nella ShopPage principale, non in ShopPageDecks
// Se in futuro vengono aggiunti, decommentare questo codice
// const goldPack1 = document.getElementById('gold-pack-1');
// if (goldPack1) {
//     goldPack1.addEventListener('click', () => {
//         showAlert("You've bought a Pile of Gold Coins !");
//     });
// }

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
const donateBtn = document.getElementById('donate-btn');
if (donateBtn) {
    donateBtn.addEventListener('click', () => {
        openDonateBanner();
    });
}

// Chiudi il banner
const closeDonateBtn = document.getElementById('close-donate-btn');
if (closeDonateBtn) {
    closeDonateBtn.addEventListener('click', () => {
        closeDonateBanner();
    });
}

// Chiudi anche cliccando sull'overlay
const donateOverlay = document.getElementById('donate-overlay');
if (donateOverlay) {
    donateOverlay.addEventListener('click', (e) => {
        if (e.target.id === 'donate-overlay') {
            closeDonateBanner();
        }
    });
}

// Azioni dei bottoni DONATE e EMAIL-US
const donateActionBtn = document.getElementById('donate-action-btn');
if (donateActionBtn) {
    donateActionBtn.addEventListener('click', () => {
        // Qui puoi aggiungere la logica per la donazione
        alert("Redirecting to donation page...");
        // window.location.href = "https://your-donation-link.com";
    });
}

const emailUsBtn = document.getElementById('email-us-btn');
if (emailUsBtn) {
    emailUsBtn.addEventListener('click', () => {
        // Qui puoi aggiungere la logica per l'email
        window.location.href = "mailto:support@manashield.com?subject=Contact from Mana Shield";
    });
}

function closeAlert() {
    const box = document.getElementById("custom-alert");
    if (box) box.classList.add("hidden");
}

function showAlert(message) {
    const text = document.getElementById("alert-text");
    const box = document.getElementById("custom-alert");
    if (!text || !box) {
        alert(message);
        return;
    }
    text.textContent = message;
    box.classList.remove("hidden");
}

const closeBtn = document.getElementById("close-alert-btn");
if (closeBtn) closeBtn.addEventListener("click", closeAlert);

// SETTINGS BANNER
function openSettingsBanner() {
    const overlay = document.getElementById("settings-overlay");
    const banner = document.getElementById("settings-banner");
    if (overlay) overlay.classList.remove("hidden");
    if (banner) banner.classList.remove("hidden");

    // Sincronizza i valori dei controlli con lo stato attuale (solo se gli elementi esistono)
    if (musicVolumeSlider && musicVolumeValue) {
        const savedMusicVolume = localStorage.getItem('musicVolume');
        const currentMusicVolume = music ? Math.round(music.volume * 100) : (savedMusicVolume ? parseInt(savedMusicVolume) : 35);
        musicVolumeSlider.value = currentMusicVolume;
        musicVolumeValue.textContent = currentMusicVolume + '%';
        musicVolumeSlider.style.setProperty('--volume-percent', currentMusicVolume + '%');
    }

    if (sfxVolumeSlider && sfxVolumeValue) {
        const savedSfxVolume = localStorage.getItem('sfxVolume') || 50;
        sfxVolumeSlider.value = savedSfxVolume;
        sfxVolumeValue.textContent = savedSfxVolume + '%';
        sfxVolumeSlider.style.setProperty('--volume-percent', savedSfxVolume + '%');
    }
}

function closeSettingsBanner() {
    const overlay = document.getElementById("settings-overlay");
    const banner = document.getElementById("settings-banner");
    if (overlay) overlay.classList.add("hidden");
    if (banner) banner.classList.add("hidden");
}

// Apri il banner quando si clicca sul pulsante settings
const settingsBtn = document.getElementById('settings-btn');
if (settingsBtn) {
    settingsBtn.addEventListener('click', () => {
        openSettingsBanner();
    });
}

// Chiudi il banner
const closeSettingsBtn = document.getElementById('close-settings-btn');
if (closeSettingsBtn) {
    closeSettingsBtn.addEventListener('click', () => {
        closeSettingsBanner();
    });
}

const logoutBtn = document.getElementById('logout-btn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
        const user = JSON.parse(sessionStorage.getItem('manaShieldUser') || 'null');
        if (user && user.username) {
            try {
                await fetch('http://localhost:3000/api/logout', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username: user.username })
                });
            } catch (_) { }
        }
        sessionStorage.removeItem('manaShieldUser');
        sessionStorage.removeItem('manaShieldSessionId');
        window.location.href = 'index.html';
    });
}

// Chiudi anche cliccando sull'overlay
const settingsOverlay = document.getElementById('settings-overlay');
if (settingsOverlay) {
    settingsOverlay.addEventListener('click', (e) => {
        if (e.target.id === 'settings-overlay') {
            closeSettingsBanner();
        }
    });
}

// MUSIC CONTINUITY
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
        music.play().catch(() => { });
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
    const numValue = parseInt(value);
    if (music) {
        const volume = numValue / 100;
        music.volume = volume;
    }
    musicVolumeValue.textContent = numValue + '%';
    musicVolumeSlider.style.setProperty('--volume-percent', numValue + '%');
}

// Aggiorna il volume degli effetti sonori
function updateSfxVolume(value) {
    const numValue = parseInt(value);
    // Qui puoi aggiungere la logica per controllare il volume degli effetti sonori
    // Per ora salviamo solo il valore
    sfxVolumeValue.textContent = numValue + '%';
    sfxVolumeSlider.style.setProperty('--volume-percent', numValue + '%');
}

// Event listeners per i controlli di volume
if (musicVolumeSlider) {
    musicVolumeSlider.addEventListener('input', (e) => {
        const value = parseInt(e.target.value);
        updateMusicVolume(value);
    });
}

if (sfxVolumeSlider) {
    sfxVolumeSlider.addEventListener('input', (e) => {
        const value = parseInt(e.target.value);
        updateSfxVolume(value);
    });
}

// Carica le impostazioni all'avvio (solo se gli slider esistono)
if (musicVolumeSlider && sfxVolumeSlider) {
    loadSettings();
}

// Azioni dei bottoni SETTINGS
const settingsActionBtn = document.getElementById('settings-action-btn');
if (settingsActionBtn && musicVolumeSlider && sfxVolumeSlider) {
    settingsActionBtn.addEventListener('click', () => {
        // Salva le impostazioni nel localStorage
        localStorage.setItem('musicVolume', musicVolumeSlider.value);
        localStorage.setItem('sfxVolume', sfxVolumeSlider.value);
        alert("Settings saved!");
        // closeSettingsBanner();
    });
}

const resetSettingsBtn = document.getElementById('reset-settings-btn');
if (resetSettingsBtn && musicVolumeSlider && sfxVolumeSlider) {
    resetSettingsBtn.addEventListener('click', () => {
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
}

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
const coinBtn = document.getElementById('coin');
const coinNum = document.getElementById('coin-num');
if (coinBtn) {
    coinBtn.addEventListener('click', () => {
        openCoinBanner();
    });
}
// Anche cliccando sul label che contiene la coin
if (coinNum) {
    coinNum.addEventListener('click', () => {
        openCoinBanner();
    });
}

// Chiudi il banner
const closeCoinBtn = document.getElementById('close-coin-btn');
if (closeCoinBtn) {
    closeCoinBtn.addEventListener('click', () => {
        closeCoinBanner();
    });
}

// Chiudi anche cliccando sull'overlay
const coinOverlay = document.getElementById('coin-overlay');
if (coinOverlay) {
    coinOverlay.addEventListener('click', (e) => {
        if (e.target.id === 'coin-overlay') {
            closeCoinBanner();
        }
    });
}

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

// Applica allo stato DOM i deck sbloccati salvati per l'utente (db/sessionStorage)
function applyUnlockedDecksFromUser() {
    if (!currentUser || !Array.isArray(currentUser.unlockedDecks)) return;
    const unlocked = currentUser.unlockedDecks.map((id) => String(id));
    document.querySelectorAll('.deck-slot-wrapper[data-deck-id]').forEach((wrapper) => {
        const id = wrapper.getAttribute('data-deck-id');
        if (id && unlocked.includes(String(id))) {
            wrapper.setAttribute('data-unlocked', 'true');
            wrapper.classList.remove('deck-slot-locked', 'locked');
            wrapper.classList.add('unlocked');
            const lockOverlay = wrapper.querySelector('.lock-overlay');
            if (lockOverlay) lockOverlay.remove();
        }
    });
}

// --------- LOGICA COINS / COSTO SBLOCCO DECK ---------
const DECK_UNLOCK_COST = 3500;

function trySpendCoins(cost) {
    if (!currentUser) return false;

    const currentCoins = Number(currentUser.goldCoins || 0);
    if (currentCoins < cost) {
        showAlert(`Not enough gold coins. You need ${cost.toLocaleString('en-US')} coins.`);
        return false;
    }

    const newAmount = currentCoins - cost;
    currentUser.goldCoins = newAmount;

    const elCoinValue = document.getElementById('coin-value');
    if (elCoinValue) {
        elCoinValue.textContent = newAmount.toLocaleString('en-US');
    }

    // Salva solo l'oro qui; i deck sbloccati vengono salvati in unlockDeck
    saveUserProgress({ goldCoins: newAmount });
    return true;
}

// Funzione per sbloccare un deck (skin / iDeck)
function unlockDeck(deckElement) {
    if (!deckElement || deckElement.getAttribute('data-unlocked') === 'true') {
        return;
    }

    // Chiedi conferma e prova ad addebitare le coins
    const confirmed = confirm(`Do you want to unlock this deck for ${DECK_UNLOCK_COST.toLocaleString('en-US')} gold coins?`);
    if (!confirmed) return;

    if (!trySpendCoins(DECK_UNLOCK_COST)) {
        // Coins insufficienti
        return;
    }

    // ID logico del deck: usa data-deck-id se presente, altrimenti id DOM o altro identificatore
    const deckId = deckElement.dataset.deckId || deckElement.id || deckElement.getAttribute('data-deck-name') || '';
    if (!deckId) {
        console.warn('unlockDeck: impossibile determinare l\'ID del deck', deckElement);
        return;
    }

    // Effetto visivo di sblocco: rimuovi lucchetto e classi locked
    const lockOverlay = deckElement.querySelector('.lock-overlay');
    if (lockOverlay) lockOverlay.remove();
    deckElement.classList.remove('locked', 'deck-slot-locked');
    deckElement.classList.add('unlocked');
    deckElement.setAttribute('data-unlocked', 'true');
    deckElement.style.cursor = 'pointer';

    // Aggiorna stato utente solo se non già presente
    if (!currentUser.unlockedDecks.includes(deckId)) {
        currentUser.unlockedDecks.push(deckId);
        saveUserProgress({ unlockedDecks: currentUser.unlockedDecks });
    }
}

// Esponi la funzione globalmente per usarla da HTML o da altre logiche (es. acquisto nello shop)
window.unlockDeck = unlockDeck;

// Click su deck: se bloccato -> sblocca con coins; se sbloccato -> seleziona
function setupDeckClicks() {
    document.querySelectorAll('.deck-slot-wrapper[data-deck-id]').forEach((wrapper) => {
        wrapper.addEventListener('click', () => {
            const isUnlocked = wrapper.getAttribute('data-unlocked') === 'true';
            if (!isUnlocked) {
                unlockDeck(wrapper);
                return;
            }
            document.querySelectorAll('.deck-slot-wrapper').forEach((w) => w.classList.remove('selected'));
            wrapper.classList.add('selected');
            const deckId = wrapper.getAttribute('data-deck-id');
            if (deckId) localStorage.setItem('selectedDeckId', deckId);
        });
    });
    const defaultWrapper = document.querySelector('.deck-slot-default');
    if (defaultWrapper) {
        defaultWrapper.addEventListener('click', () => {
            document.querySelectorAll('.deck-slot-wrapper').forEach((w) => w.classList.remove('selected'));
            defaultWrapper.classList.add('selected');
            localStorage.setItem('selectedDeckId', '1');
        });
    }
}

// Inizializza lo stato sbloccato dei deck e i click al caricamento (da db/sessionStorage)
document.addEventListener('DOMContentLoaded', () => {
    applyUnlockedDecksFromUser();
    setupDeckClicks();
});
