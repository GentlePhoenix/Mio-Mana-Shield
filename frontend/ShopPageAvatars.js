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

    currentUser.unlockedAvatars = Array.isArray(currentUser.unlockedAvatars) ? currentUser.unlockedAvatars : [];
    currentUser.unlockedFrames = Array.isArray(currentUser.unlockedFrames) ? currentUser.unlockedFrames : [];
    currentUser.unlockedDecks = Array.isArray(currentUser.unlockedDecks) ? currentUser.unlockedDecks : [];
}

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

// sezione di default quando siamo sulla ShopPage: "gold-packs"
setActiveShopTab('avatars');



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

    // Sincronizza i valori dei controlli con lo stato attuale
    const savedMusicVolume = localStorage.getItem('musicVolume');
    const currentMusicVolume = music ? Math.round(music.volume * 100) : (savedMusicVolume ? parseInt(savedMusicVolume) : 35);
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

// --------- LOGICA COINS / COSTO SBLOCCO AVATAR ---------
const AVATAR_UNLOCK_COST = 500;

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

    // Salva solo l'oro qui; gli avatar sbloccati vengono salvati in unlockAvatar
    saveUserProgress({ goldCoins: newAmount });
    return true;
}

// Funzione per sbloccare un avatar (solo effetti visivi + salvataggio avatar)
function unlockAvatar(avatarElement) {
    if (!avatarElement || avatarElement.getAttribute('data-unlocked') === 'true') {
        return;
    }

    // Trova il wrapper e il lucchetto overlay
    const wrapper = avatarElement.parentElement;
    const lockOverlay = wrapper ? wrapper.querySelector('.lock-overlay') : null;

    // Aggiungi la classe per l'animazione
    avatarElement.classList.add('unlocking');
    avatarElement.classList.add('unlocked-glow');

    // Dopo l'animazione, rimuovi le classi di blocco e il lucchetto
    setTimeout(() => {
        if (lockOverlay) {
            lockOverlay.classList.add('unlocking');
            setTimeout(() => {
                lockOverlay.remove();
            }, 800);
        }
        avatarElement.classList.remove('locked');
        avatarElement.classList.remove('unlocking');
        avatarElement.setAttribute('data-unlocked', 'true');
        avatarElement.style.cursor = 'pointer';

        // Rimuovi l'effetto glow dopo un po'
        setTimeout(() => {
            avatarElement.classList.remove('unlocked-glow');
        }, 1200);

        // Salva nei progressi dell'utente
        const avatarId = avatarElement.dataset.avatarId || avatarElement.id || avatarElement.getAttribute('src') || '';
        if (avatarId && !currentUser.unlockedAvatars.includes(avatarId)) {
            currentUser.unlockedAvatars.push(avatarId);
            saveUserProgress({ unlockedAvatars: currentUser.unlockedAvatars });
        }
    }, 100);
}

// Applica allo stato DOM gli avatar sbloccati salvati per l'utente (db/sessionStorage)
function applyUnlockedAvatarsFromUser() {
    if (!currentUser || !Array.isArray(currentUser.unlockedAvatars)) return;
    const unlocked = currentUser.unlockedAvatars.map((id) => String(id));
    document.querySelectorAll('.avatar').forEach((avatar) => {
        const id = avatar.getAttribute('data-avatar-id');
        if (id && unlocked.includes(String(id))) {
            avatar.setAttribute('data-unlocked', 'true');
            avatar.classList.remove('locked');
        }
    });
}

// Aggiungi lucchetti agli elementi bloccati
function addLockOverlays() {
    // Seleziona tutti gli avatar e frame prima di wrapparli
    const allAvatars = document.querySelectorAll('.avatar');
    const allFrames = document.querySelectorAll('.frame:not(#player-avatar-slot)');

    // Aggiungi lucchetti agli avatar bloccati
    allAvatars.forEach(avatar => {
        if (avatar.classList.contains('locked')) {
            // Crea un wrapper div per l'avatar
            const wrapper = document.createElement('div');
            wrapper.className = 'avatar-wrapper';

            // Inserisci il wrapper prima dell'avatar
            avatar.parentNode.insertBefore(wrapper, avatar);

            // Sposta l'avatar dentro il wrapper
            wrapper.appendChild(avatar);

            // Aggiungi il lucchetto al wrapper
            const lockOverlay = document.createElement('span');
            lockOverlay.className = 'lock-overlay';
            lockOverlay.textContent = '';
            lockOverlay.style.display = 'block';
            lockOverlay.style.visibility = 'visible';
            wrapper.appendChild(lockOverlay);

            console.log('Lock overlay aggiunto a avatar:', avatar);
        }
    });


}

// AVATAR SELECTION
let selectedAvatar = null;

function setupAvatarSelection() {
    const avatars = document.querySelectorAll('.avatar');

    avatars.forEach(avatar => {
        avatar.addEventListener('click', () => {
            const isUnlocked = avatar.getAttribute('data-unlocked') === 'true';

            if (!isUnlocked) {
                // Se l'avatar è bloccato, prova ad acquistarlo con le coins
                const confirmed = confirm(`Do you want to unlock this avatar for ${AVATAR_UNLOCK_COST.toLocaleString('en-US')} gold coins?`);
                if (!confirmed) return;

                if (!trySpendCoins(AVATAR_UNLOCK_COST)) {
                    // Coins insufficienti
                    return;
                }

                unlockAvatar(avatar);
                showAlert('Avatar unlocked successfully!');
                return;
            }

            // Rimuovi la selezione precedente
            if (selectedAvatar) {
                selectedAvatar.classList.remove('selected');
            }

            // Aggiungi la selezione al nuovo avatar
            avatar.classList.add('selected');
            selectedAvatar = avatar;

            // Aggiorna lo slot nell'header (avatar sotto + cornice sopra) e salva, come su UserPage
            const avatarImg = document.getElementById('player-avatar-img');
            if (avatarImg) {
                const src = avatar.getAttribute('src') || avatar.src;
                avatarImg.src = src;
            }

            const avatarId = Number(avatar.getAttribute('data-avatar-id'));
            if (Number.isFinite(avatarId) && avatarId > 0) {
                currentUser.selectedAvatar = avatarId;
                sessionStorage.setItem('manaShieldUser', JSON.stringify(currentUser));
                if (typeof window.setSelectedAvatarInDb === 'function') {
                    window.setSelectedAvatarInDb(avatarId).catch((e) => {
                        console.error('Errore salvataggio avatar:', e);
                    });
                }
            }
        });
    });

    // Evidenzia l'avatar salvato nel profilo utente, altrimenti il primo sbloccato
    const selectedAvatarId = String(currentUser && currentUser.selectedAvatar != null ? currentUser.selectedAvatar : '');
    const savedAvatar = selectedAvatarId
        ? Array.from(avatars).find(a => String(a.getAttribute('data-avatar-id')) === selectedAvatarId)
        : null;
    const fallbackAvatar = Array.from(avatars).find(a => a.getAttribute('data-unlocked') === 'true');
    const avatarToSelect = (savedAvatar && savedAvatar.getAttribute('data-unlocked') === 'true') ? savedAvatar : fallbackAvatar;

    if (avatarToSelect) {
        avatarToSelect.classList.add('selected');
        selectedAvatar = avatarToSelect;
    }
}

// Inizializza lucchetti e selezione quando il DOM è pronto
document.addEventListener('DOMContentLoaded', () => {
    applyUnlockedAvatarsFromUser();
    addLockOverlays();
    setupAvatarSelection();
});

// Esporta le funzioni di sblocco per uso futuro (quando si implementa l'acquisto con coins)
window.unlockAvatar = unlockAvatar;
