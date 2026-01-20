// navigation buttons
/*
document.getElementById('profile-btn').addEventListener('click', () => {
    window.location.href = "ProfilePage.html";
});

document.getElementById('leaderboard-btn').addEventListener('click', () => {
    window.location.href = "LeaderboardPage.html";
}); 
*/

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

// flame animation on page load
const img = document.querySelector(".flame-wrap");
img.classList.add("active");
img.addEventListener("animationend", () => {
    img.classList.remove("active");
});

const music = document.getElementById("bg-music");

music.play();

