const API = "http://localhost:3000";

// Dati utente loggato (sessionStorage) - coerenza con login
const currentUser = JSON.parse(sessionStorage.getItem('manaShieldUser') || 'null');
if (!currentUser) {
    window.location.href = "index.html";
} else {
    function formatNumber(n) {
        return Number(n).toLocaleString('en-US');
    }
    function updatePlayerProfileUI() {
        const u = JSON.parse(sessionStorage.getItem('manaShieldUser') || 'null') || currentUser;
        const elUsername = document.getElementById('player-username');
        const elLeague = document.getElementById('player-league');
        const elRanking = document.getElementById('player-ranking');
        const elCoinValue = document.getElementById('coin-value');
        if (elUsername) elUsername.textContent = u.username || '';
        if (elLeague) elLeague.textContent = 'League: ' + (u.league || 'Wood');
        if (elRanking) elRanking.textContent = 'Rank: #' + formatNumber(u.rank != null ? u.rank : 0);
        if (elCoinValue) elCoinValue.textContent = formatNumber(u.goldCoins != null ? u.goldCoins : 0);
    }
    updatePlayerProfileUI();
    // Refresh dati utente dal server per coins aggiornate
    (async function refreshUserProfile() {
        if (!currentUser.id) return;
        try {
            const res = await fetch(`${API}/api/users/${encodeURIComponent(currentUser.id)}`);
            const data = await res.json();
            if (data && data.success && data.user) {
                Object.assign(currentUser, data.user);
                sessionStorage.setItem('manaShieldUser', JSON.stringify(currentUser));
                updatePlayerProfileUI();
            }
        } catch (_) { /* usa dati da sessionStorage */ }
    })();
}

const wheel = document.getElementById("roulette-wheel");
const spinBtn = document.getElementById("spin-btn");
const resultEl = document.getElementById("result-message");

const COOLDOWN_MS = 24 * 60 * 60 * 1000; // 24 ore
const COOLDOWN_STORAGE_KEY = "manaShield_rouletteNextSpinAt";

function getNextSpinAt() {
    const raw = localStorage.getItem(COOLDOWN_STORAGE_KEY);
    if (raw === null) return null;
    const ts = parseInt(raw, 10);
    return Number.isFinite(ts) ? ts : null;
}

function setNextSpinAt(ts) {
    localStorage.setItem(COOLDOWN_STORAGE_KEY, String(ts));
}

let cooldownIntervalId = null;

function formatCountdown(msLeft) {
    if (msLeft <= 0) return "00:00:00";
    const totalSec = Math.floor(msLeft / 1000);
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}

function updateCooldownUI() {
    const timerEl = document.getElementById("roulette-cooldown-timer");
    const countdownEl = document.getElementById("cooldown-countdown");
    const nextAt = getNextSpinAt();
    const now = Date.now();

    if (nextAt !== null && now < nextAt) {
        spinBtn.disabled = true;
        if (timerEl) timerEl.classList.remove("hidden");
        const tick = () => {
            const left = getNextSpinAt() - Date.now();
            if (left <= 0) {
                if (cooldownIntervalId) clearInterval(cooldownIntervalId);
                cooldownIntervalId = null;
                setNextSpinAt(0);
                if (timerEl) timerEl.classList.add("hidden");
                spinBtn.disabled = false;
                if (countdownEl) countdownEl.textContent = "00:00:00";
                return;
            }
            if (countdownEl) countdownEl.textContent = formatCountdown(left);
        };
        tick();
        if (cooldownIntervalId) clearInterval(cooldownIntervalId);
        cooldownIntervalId = setInterval(tick, 1000);
    } else {
        if (cooldownIntervalId) {
            clearInterval(cooldownIntervalId);
            cooldownIntervalId = null;
        }
        if (timerEl) timerEl.classList.add("hidden");
        spinBtn.disabled = false;
    }
}

// All'avvio: applica cooldown se presente
updateCooldownUI();

const SEGMENTS = 8;
const prizes = Array.from({ length: SEGMENTS }, (_, i) => `PRIZE ${i + 1}`);
const ROULETTE_COINS_BY_PRIZE = {
    1: 100,
    2: 50,
    3: 30,
    4: 20,
    5: 10,
    6: 5,
    7: 3,
    8: 1
};

// Spicchio 1 a ore 3 + puntatore a ore 3
const POINTER_ANGLE = 0;
const START_OFFSET_DEG = -15;

let spinning = false;

function closeAlert() {
    const box = document.getElementById("custom-alert");
    const overlay = document.getElementById("alert-overlay");
    if (box) box.classList.add("hidden");
    if (overlay) overlay.classList.add("hidden");
}

function showAlert(message) {
    const text = document.getElementById("alert-text");
    const box = document.getElementById("custom-alert");
    const overlay = document.getElementById("alert-overlay");
    if (!text || !box) {
        alert(message);
        return;
    }
    text.textContent = message;
    box.classList.remove("hidden");
    if (overlay) overlay.classList.remove("hidden");
}

const closeBtn = document.getElementById("close-alert-btn");
if (closeBtn) closeBtn.addEventListener("click", closeAlert);

// function showCoinsToast(prizeNumber, coins) {
//     const toast = document.getElementById("coins-toast");
//     const text = document.getElementById("coins-toast-text");
//     const closeBtn = document.getElementById("coins-toast-close");
//     if (!toast || !text) return;

//     const prizeLabel = Number.isFinite(prizeNumber) ? `PREMIO ${prizeNumber}` : "PREMIO";
//     text.textContent = `${prizeLabel}: +${Number(coins).toLocaleString('en-US')} COINS`;
//     toast.classList.remove("hidden");
//     toast.classList.remove("show");
//     void toast.offsetWidth;
//     toast.classList.add("show");
// }

// const coinsToastCloseBtn = document.getElementById("coins-toast-close");
// if (coinsToastCloseBtn) {
//     coinsToastCloseBtn.addEventListener("click", () => {
//         const toast = document.getElementById("coins-toast");
//         if (!toast) return;
//         toast.classList.add("hidden");
//         toast.classList.remove("show");
//     });
// }

function getCoinsByPrize(prizeNumber) {
    return ROULETTE_COINS_BY_PRIZE[prizeNumber] || 0;
}

async function awardRouletteCoins(prizeNumber) {
    const user = JSON.parse(sessionStorage.getItem('manaShieldUser') || 'null') || currentUser;
    if (!user || !user.id) return null;
    try {
        const res = await fetch(`${API}/api/roulette/reward`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId: user.id, prizeNumber })
        });
        const data = await res.json();
        if (data && data.success && data.user) {
            Object.assign(currentUser, data.user);
            sessionStorage.setItem('manaShieldUser', JSON.stringify(currentUser));
            const elCoinValue = document.getElementById('coin-value');
            if (elCoinValue) {
                elCoinValue.textContent = (currentUser.goldCoins != null ? currentUser.goldCoins : 0).toLocaleString('en-US');
            }
            return { coinsAwarded: data.coinsAwarded, user: data.user };
        }
    } catch (err) {
        console.error(err);
    }
    return null;
}

spinBtn.addEventListener("click", () => {
    if (spinning) return;
    const nextAt = getNextSpinAt();
    if (nextAt !== null && Date.now() < nextAt) return;
    spinning = true;
    spinBtn.disabled = true;
    resultEl.textContent = "";

    // reset sempre alla posizione "1"
    wheel.style.transform = "rotate(0deg)";

    const winnerIndex = Math.floor(Math.random() * SEGMENTS);
    const segmentAngle = 360 / SEGMENTS; // 45°
    const winnerCenterAngle = winnerIndex * segmentAngle + segmentAngle / 2;

    const extraSpins = 6;
    const targetRotation =
        extraSpins * 360 +
        (POINTER_ANGLE - (winnerCenterAngle + START_OFFSET_DEG));

    const duration = 4200 + Math.floor(Math.random() * 1200);

    const prizeNumber = winnerIndex + 1;

    animateRotation(0, targetRotation, duration, async () => {
        const reward = await awardRouletteCoins(prizeNumber);
        const coinsWon = reward?.coinsAwarded ?? getCoinsByPrize(prizeNumber);
        showAlert(`CONGRATZ ! YOU WON ${coinsWon} COINS`);

        spinning = false;
        setNextSpinAt(Date.now() + COOLDOWN_MS);
        updateCooldownUI();
    });
});

function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
}

function animateRotation(fromDeg, toDeg, duration, onDone) {
    const startTime = performance.now();

    function frame(now) {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / duration);
        const eased = easeOutCubic(t);

        const value = fromDeg + (toDeg - fromDeg) * eased;
        wheel.style.transform = `rotate(${value}deg)`;

        if (t < 1) requestAnimationFrame(frame);
        else onDone?.();
    }

    requestAnimationFrame(frame);
}

document.getElementById('back-to-menu-btn').addEventListener('click', () => {
    window.location.href = "MainPage.html";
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
