// Mostra la login page dopo 3 secondi
window.addEventListener("load", () => {
    setTimeout(() => {
        document.getElementById("loading").classList.add("hidden");
        document.getElementById("login").classList.remove("hidden");
    }, 3000);
});

// Placeholder login
document.getElementById("google-login").addEventListener("click", () => {
    console.log("Google login clicked");
});

document.getElementById("apple-login").addEventListener("click", () => {
    console.log("Apple login clicked");
});
