// Mostra la login page dopo 3 secondi
window.addEventListener('load', () => {
    setTimeout(() => {
        document.getElementById('loading').classList.add('hidden');
        document.getElementById('login').classList.remove('hidden');
    }, 3000);
});

// Placeholder auth actions
document.getElementById('enterBtn').addEventListener('click', () => {
    window.location.href = "MainPage.html";
});

document.getElementById('googleBtn').addEventListener('click', () => {
    alert('Google login – coming soon');
});

document.getElementById('appleBtn').addEventListener('click', () => {
    alert('Apple login – coming soon');
});