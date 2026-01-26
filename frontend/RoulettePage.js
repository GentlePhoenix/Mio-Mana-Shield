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