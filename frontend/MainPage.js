document.getElementById('play-btn').addEventListener('click', () => {
    window.location.href = "GamePage.html";
});

document.getElementById('roulette-btn').addEventListener('click', () => {
    window.location.href = "RoulettePage.html";
});

document.getElementById('shop-btn').addEventListener('click', () => {
    window.location.href = "ShopPage.html";
});

const img = document.querySelector(".flame-wrap");
img.classList.add("active");
img.addEventListener("animationend", () => {
    img.classList.remove("active");
});
