document.getElementById('back-to-menu-btn').addEventListener('click', () => {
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

// manteniamo il comportamento esistente di gold-packs (alert) e aggiungiamo la selezione
document.getElementById('gold-packs').addEventListener('click', () => {
    setActiveShopTab('gold-packs');
    alert("You bought a Gold Pack!");
});