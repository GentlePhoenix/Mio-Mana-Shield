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
setActiveShopTab('gold-packs');

document.getElementById('gold-pack-1').addEventListener('click', () => {

    showAlert("You've bought a Pile of Gold Coins !");
});

document.getElementById('gold-pack-2').addEventListener('click', () => {
    showAlert("You've bought a Pouch Full of Gold Coins !");
});

document.getElementById('gold-pack-3').addEventListener('click', () => {
    showAlert("You've bought a Small Chest Full of Gold Coins !");
});

document.getElementById('gold-pack-4').addEventListener('click', () => {
    showAlert("You've bought a Medium Chest Full of Gold Coins !");
});

document.getElementById('gold-pack-5').addEventListener('click', () => {
    showAlert("You've bought a Large Chest Full of Gold Coins !");
});

document.getElementById('gold-pack-6').addEventListener('click', () => {
    showAlert("You've bought a Supreme Chest Full of Gold Coins !");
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

// CONFIGURAZIONE PACCHETTI: gold coins e prezzi
const PACK_CONFIG = {
    'gold-pack-1': { packId: 'coin-pack-1', coins: '1,000', price: '0.99' },
    'gold-pack-2': { packId: 'coin-pack-2', coins: '6,000', price: '4.99' },
    'gold-pack-3': { packId: 'coin-pack-3', coins: '14,000', price: '9.99' },
    'gold-pack-4': { packId: 'coin-pack-4', coins: '40,000', price: '24.99' },
    'gold-pack-5': { packId: 'coin-pack-5', coins: '90,000', price: '49.99' },
    'gold-pack-6': { packId: 'coin-pack-6', coins: '200,000', price: '99.99' },
    'coin-pack-1': { packId: 'coin-pack-1', coins: '1,000', price: '0.99' },
    'coin-pack-2': { packId: 'coin-pack-2', coins: '6,000', price: '4.99' },
    'coin-pack-3': { packId: 'coin-pack-3', coins: '14,000', price: '9.99' },
    'coin-pack-4': { packId: 'coin-pack-4', coins: '40,000', price: '24.99' },
    'coin-pack-5': { packId: 'coin-pack-5', coins: '90,000', price: '49.99' },
    'coin-pack-6': { packId: 'coin-pack-6', coins: '200,000', price: '99.99' }
};

let currentSelectedPackId = null;

// PURCHASE BANNER (con scelta PayPal / Carta di credito)
function openPurchaseBanner(clickedElementId) {
    const config = PACK_CONFIG[clickedElementId];
    if (!config) {
        console.warn('No PACK_CONFIG for', clickedElementId);
        return;
    }

    currentSelectedPackId = config.packId;

    const overlay = document.getElementById('purchase-overlay');
    const banner = document.getElementById('purchase-banner');
    const coinsSpan = document.getElementById('purchase-pack-coins');
    const priceSpan = document.getElementById('purchase-pack-price');

    if (coinsSpan) coinsSpan.textContent = config.coins;
    if (priceSpan) priceSpan.textContent = `$${config.price}`;

    if (overlay) overlay.classList.remove('hidden');
    if (banner) banner.classList.remove('hidden');
}

function closePurchaseBanner() {
    const overlay = document.getElementById('purchase-overlay');
    const banner = document.getElementById('purchase-banner');
    const paypalContainer = document.getElementById('paypal-buttons-container');

    if (overlay) overlay.classList.add('hidden');
    if (banner) banner.classList.add('hidden');
    if (paypalContainer) {
        paypalContainer.classList.add('hidden');
        paypalContainer.innerHTML = '';
    }

    currentSelectedPackId = null;
}

const purchaseCloseBtn = document.getElementById('purchase-close-btn');
if (purchaseCloseBtn) {
    purchaseCloseBtn.addEventListener('click', closePurchaseBanner);
}

const purchaseOverlay = document.getElementById('purchase-overlay');
if (purchaseOverlay) {
    purchaseOverlay.addEventListener('click', (e) => {
        if (e.target.id === 'purchase-overlay') {
            closePurchaseBanner();
        }
    });
}
async function startPayPalCheckout(packId) {
    if (!currentUser || !currentUser.id) {
        alert("You must be logged in.");
        return;
    }

    const container = document.getElementById("paypal-buttons-container");
    if (!container) {
        alert("PayPal container not found.");
        return;
    }
    container.classList.remove("hidden");
    container.innerHTML = ""; // pulisci

    paypal.Buttons({
        createOrder: async function() {
            const res = await fetch("http://localhost:3000/api/paypal/create-order", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ packId })
            });
            const data = await res.json();
            return data.id; // orderId
        },
        onApprove: async function(data) {
            const res = await fetch("http://localhost:3000/api/paypal/capture-order", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    orderId: data.orderID,
                    userId: currentUser.id,
                    packId
                })
            });
            const result = await res.json();
            if (result && result.success && result.user) {
                Object.assign(currentUser, result.user);
                sessionStorage.setItem("manaShieldUser", JSON.stringify(currentUser));
                const elCoinValue = document.getElementById('coin-value');
                if (elCoinValue) {
                    elCoinValue.textContent = (currentUser.goldCoins || 0).toLocaleString('en-US');
                }
                alert("Payment completed! Coins added to your account.");
            } else {
                alert("Payment completed but user update failed.");
            }
            container.classList.add("hidden");
        },
        onCancel: function() {
            alert("Payment cancelled.");
            container.classList.add("hidden");
        },
        onError: function(err) {
            console.error("PayPal error:", err);
            alert("There was an error with PayPal.");
            container.classList.add("hidden");
        }
    }).render("#paypal-buttons-container");
}

// BOTTONI METODO DI PAGAMENTO NEL BANNER
const purchasePaypalBtn = document.getElementById('purchase-paypal-btn');
if (purchasePaypalBtn) {
    purchasePaypalBtn.addEventListener('click', () => {
        if (!currentSelectedPackId) {
            alert('No pack selected.');
            return;
        }
        // Avvia direttamente il checkout PayPal per il pacchetto selezionato
        startPayPalCheckout(currentSelectedPackId);
    });
}

const purchaseCardBtn = document.getElementById('purchase-card-btn');
if (purchaseCardBtn) {
    purchaseCardBtn.addEventListener('click', () => {
        if (!currentSelectedPackId) {
            alert('No pack selected.');
            return;
        }
        // Per ora la carta di credito può usare lo stesso flusso (PayPal gestisce anche le carte)
        startPayPalCheckout(currentSelectedPackId);
    });
}

// Quando clicco sui pacchetti principali della ShopPage apro il banner di acquisto
for (let i = 1; i <= 6; i++) {
    const mainPackId = `gold-pack-${i}`;
    const mainPackElement = document.getElementById(mainPackId);
    if (mainPackElement) {
        mainPackElement.addEventListener('click', () => {
            openPurchaseBanner(mainPackId);
        });
    }
}

// Quando clicco sui pacchetti all'interno del coin-banner apro lo stesso banner di acquisto
for (let i = 1; i <= 6; i++) {
    const modalPackId = `coin-pack-${i}`;
    const modalPackElement = document.getElementById(modalPackId);
    if (modalPackElement) {
        modalPackElement.addEventListener('click', (e) => {
            e.stopPropagation();
            openPurchaseBanner(modalPackId);
        });
    }
}