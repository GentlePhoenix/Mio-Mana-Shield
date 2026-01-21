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