document.getElementById('roulette').addEventListener('click', () => {
    window.location.href = "RoulettePage.html";
});

const img = document.querySelector(".flame-wrap");
img.classList.add("active");
img.addEventListener("animationend", () => {
    img.classList.remove("active");
});
