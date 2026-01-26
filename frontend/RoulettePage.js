const wheel = document.getElementById("roulette-wheel");
const spinBtn = document.getElementById("spin-btn");
const resultEl = document.getElementById("result-message");

const SEGMENTS = 8;
const prizes = Array.from({ length: SEGMENTS }, (_, i) => `PRIZE ${i + 1}`);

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

spinBtn.addEventListener("click", () => {
    if (spinning) return;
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

    animateRotation(0, targetRotation, duration, () => {
        showAlert(`CONGRATZ ! YOU WON ${prizes[winnerIndex]} !`);

        spinning = false;
        spinBtn.disabled = false;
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
        updateMusicVolume(savedMusicVolume);
    } else {
        updateMusicVolume(35); // Default 35%
    }

    if (savedSfxVolume !== null) {
        sfxVolumeSlider.value = savedSfxVolume;
        updateSfxVolume(savedSfxVolume);
    } else {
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