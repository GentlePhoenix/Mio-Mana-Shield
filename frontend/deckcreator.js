const API = "http://localhost:3000";

const allCardsDiv = document.getElementById("allCards");
const deckCardsDiv = document.getElementById("deckCards");
const deckSelect = document.getElementById("deckSelect");

let allCards = [];
/** Deck attualmente selezionato: usato come unica fonte di verità per evitare reset del menu. */
let currentDeckId = "";

document.addEventListener("click", (e) => {
    console.log("Clicked element:", e.target);
});

function syncSelectToCurrentDeck() {
    if (currentDeckId && deckSelect.value !== currentDeckId) {
        deckSelect.value = currentDeckId;
    }
}

/* ---------------- INIT ---------------- */

async function init() {
    await loadDecks();
    deckSelect.addEventListener("change", () => {
        currentDeckId = deckSelect.value;
        loadDeckCards();
    });
    await loadAllCards();
    await loadDeckCards();
    currentDeckId = deckSelect.value || "";
}

async function loadDecks() {
    const res = await fetch(`${API}/decksList`);
    const allDecks = await res.json();
    deckSelect.innerHTML = "";
    allDecks.forEach(deck => {
        const opt = document.createElement("option");
        opt.value = String(deck.id);
        opt.textContent = deck.name;
        deckSelect.appendChild(opt);
    });
}

async function loadAllCards() {
    const res = await fetch(`${API}/cards`);
    allCards = await res.json();

    const fragment = document.createDocumentFragment();
    allCards.forEach(card => {
        const div = document.createElement("div");
        div.className = "card";
        div.innerHTML = `
            <div class="card-name">${card.name}</div>
            <div>Power: ${card.power} | Life: ${card.life}</div>
        `;
        div.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            addCardToDeck(card);
        };
        fragment.appendChild(div);
    });
    allCardsDiv.innerHTML = "";
    allCardsDiv.appendChild(fragment);
}

async function loadDeckCards(deckId) {
    const faction = deckId != null ? String(deckId) : (currentDeckId || deckSelect.value);
    if (!faction) return;
    const res = await fetch(`${API}/decks/${faction}`);
    if (!res.ok) return;
    const deckCards = await res.json();
    const list = Array.isArray(deckCards) ? deckCards : [];

    const fragment = document.createDocumentFragment();
    list.forEach(card => {
        const div = document.createElement("div");
        div.className = "card";
        div.innerHTML = `
            <div class="card-name">${card.name}</div>
            <div class="quantity">Quantità: ${card.quantity}</div>
        `;
        div.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            removeCardFromDeck(card.id);
        });
        fragment.appendChild(div);
    });
    deckCardsDiv.innerHTML = "";
    deckCardsDiv.appendChild(fragment);
    if (deckId != null) {
        currentDeckId = String(deckId);
        deckSelect.value = currentDeckId;
    }
}


async function addCardToDeck(card) {
    const selectedDeckId = currentDeckId || deckSelect.value;
    if (!selectedDeckId) return;

    try {
        await fetch(`${API}/decks`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ card, faction: selectedDeckId })
        });
        currentDeckId = selectedDeckId;
        await loadDeckCards(selectedDeckId);
        deckSelect.value = currentDeckId;
        setTimeout(syncSelectToCurrentDeck, 0);
    } catch (error) {
        console.error("Errore aggiungendo carta:", error);
    }
}

window.addEventListener("beforeunload", () => {
    console.log("PAGE IS RELOADING");
});

async function removeCardFromDeck(cardId) {
    const selectedDeckId = currentDeckId || deckSelect.value;
    if (!selectedDeckId) return;

    try {
        await fetch(`${API}/decks`, {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ cardId, faction: selectedDeckId })
        });
        currentDeckId = selectedDeckId;
        await loadDeckCards(selectedDeckId);
        deckSelect.value = currentDeckId;
        setTimeout(syncSelectToCurrentDeck, 0);
    } catch (error) {
        console.error("Errore rimuovendo carta:", error);
    }
}

init();