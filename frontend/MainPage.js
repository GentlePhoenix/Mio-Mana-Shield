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

document.getElementById('play-btn').addEventListener('click', () => {
    window.location.href = "GamePage.html";
});

document.getElementById('roulette-btn').addEventListener('click', () => {
    window.location.href = "RoulettePage.html";
});

/*
document.getElementById('logout-btn').addEventListener('click', () => {
    window.location.href = "LoginPage.html";
});
*/

const music = document.getElementById("bg-music");

music.play();

const cards = document.querySelectorAll('.selectable-deck-image');

cards.forEach(card => {
    card.addEventListener('click', () => {
        // 1. Rimuovi la classe 'selected' da TUTTE le carte
        cards.forEach(c => c.classList.remove('selected'));

        // 2. Aggiungila solo a quella cliccata
        card.classList.add('selected');
    });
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