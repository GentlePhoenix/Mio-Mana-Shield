const API = "http://localhost:3000";

// Mostra la login page dopo 3 secondi
window.addEventListener('load', () => {
    setTimeout(() => {
        document.getElementById('loading').classList.add('hidden');
        document.getElementById('login').classList.remove('hidden');
    }, 3000);
});

// Login con username/password contro backend (db.json)
document.getElementById('enterBtn').addEventListener('click', async () => {
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const username = (usernameInput && usernameInput.value) ? usernameInput.value.trim() : '';
    const password = (passwordInput && passwordInput.value) ? passwordInput.value : '';

    if (!username || !password) {
        alert('Inserisci username e password');
        return;
    }

    try {
        const res = await fetch(`${API}/api/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const data = await res.json();

        if (data.success && data.user) {
            sessionStorage.setItem('manaShieldUser', JSON.stringify(data.user));
            if (data.sessionId) sessionStorage.setItem('manaShieldSessionId', data.sessionId);
            window.location.href = "MainPage.html";
        } else {
            alert(data.error || 'Credenziali non valide');
        }
    } catch (err) {
        console.error(err);
        alert('Impossibile contattare il server. Verifica che il backend sia avviato (porta 3000).');
    }
});

document.getElementById('googleBtn').addEventListener('click', () => {
    alert('Google login – coming soon');
});

document.getElementById('appleBtn').addEventListener('click', () => {
    alert('Apple login – coming soon');
});