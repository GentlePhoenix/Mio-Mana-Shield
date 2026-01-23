document.getElementById('shop-back-to-menu-btn').addEventListener('click', () => {
    window.location.href = "MainPage.html";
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