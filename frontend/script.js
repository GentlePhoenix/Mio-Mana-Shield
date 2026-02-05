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
    alert('Google login - coming soon');
});

document.getElementById('appleBtn').addEventListener('click', () => {
    alert('Apple login - coming soon');
});

// Registrazione
const registerBtn = document.getElementById('registerBtn');
const registerBanner = document.getElementById('registerBanner');
const closeRegister = document.getElementById('closeRegister');
const registerForm = document.getElementById('registerForm');

function isRegisterOpen() {
    return registerBanner && !registerBanner.classList.contains('hidden');
}

function openRegisterBanner() {
    registerBanner.classList.remove('hidden');
    registerBanner.setAttribute('aria-hidden', 'false');
}

function closeRegisterBanner() {
    registerBanner.classList.add('hidden');
    registerBanner.setAttribute('aria-hidden', 'true');
}

if (registerBtn) {
    registerBtn.addEventListener('click', openRegisterBanner);
}

if (closeRegister) {
    closeRegister.addEventListener('click', closeRegisterBanner);
}

if (registerBanner) {
    registerBanner.addEventListener('click', (e) => {
        if (e.target === registerBanner) closeRegisterBanner();
    });
}

if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('regUsername').value.trim();
        const email = document.getElementById('regEmail').value.trim();
        const password = document.getElementById('regPassword').value;
        const passwordConfirm = document.getElementById('regPasswordConfirm').value;

        if (!username || !password) {
            alert('Inserisci username e password');
            return;
        }

        if (password.length < 6) {
            alert('La password deve avere almeno 6 caratteri');
            return;
        }

        if (password !== passwordConfirm) {
            alert('Le password non coincidono');
            return;
        }

        try {
            const res = await fetch(`${API}/api/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password, email })
            });

            const data = await res.json();
            if (data.success && data.user) {
                document.getElementById('username').value = username;
                document.getElementById('password').value = password;
                registerForm.reset();
                closeRegisterBanner();
                alert('Registrazione completata! Ora puoi fare login.');
            } else {
                alert(data.error || 'Registrazione fallita');
            }
        } catch (err) {
            console.error(err);
            alert('Impossibile contattare il server. Verifica che il backend sia avviato (porta 3000).');
        }
    });
}

// Login con tasto Invio (solo se il banner registrazione è chiuso)
document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    if (isRegisterOpen()) return;

    const active = document.activeElement;
    const isLoginField = active && (active.id === 'username' || active.id === 'password');
    if (isLoginField) {
        e.preventDefault();
        document.getElementById('enterBtn').click();
    }
});
