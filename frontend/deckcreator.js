const API = "http://localhost:3000";

const allCardsDiv = document.getElementById("allCards");
const deckCardsDiv = document.getElementById("deckCards");
const deckSelect = document.getElementById("deckSelect");

let allCards = [];
document.addEventListener("click", (e) => {
    console.log("Clicked element:", e.target);
});

/* ---------------- INIT ---------------- */

async function init() {
    await loadDecks();
    await loadAllCards();
    await loadDeckCards();
}

async function loadDecks() {
    // i deck stanno solo nel db.json → li hardcodiamo o li carichi a parte
    const res = await fetch(`${API}/decksList`);
    const allDecks = await res.json();
    console.log(allDecks);
    deckSelect.innerHTML = "";
    allDecks.forEach(deck => {
        const opt = document.createElement("option");
        opt.value = deck.id;
        opt.textContent = deck.name;
        deckSelect.appendChild(opt);
    });

    deckSelect.addEventListener("change", loadDeckCards);
}

async function loadAllCards() {
    const res = await fetch(`${API}/cards`);
    allCards = await res.json();

    allCardsDiv.innerHTML = "";
    allCards.forEach(card => {
        const div = document.createElement("div");
        div.className = "card";
        div.innerHTML = `
            <div class="card-name">${card.name}</div>
            <div>Power: ${card.power} | Life: ${card.life}</div>
        `;
        div.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation(); // ⬅ BLOCCA IL RELOAD
            addCardToDeck(card);
        }


        allCardsDiv.appendChild(div);
    });
}

async function loadDeckCards() {
    const faction = deckSelect.value;
    const res = await fetch(`${API}/decks/${faction}`);
    const deckCards = await res.json();

    deckCardsDiv.innerHTML = "";
    deckCards.forEach(card => {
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

        deckCardsDiv.appendChild(div);
    });
}


async function addCardToDeck(card) {
    const faction = deckSelect.value;

    try {
        await fetch(`${API}/decks`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ card, faction })
        });

        await loadDeckCards(); // ⬅ ora aspetta che il mazzo si aggiorni
    } catch (error) {
        console.error("Errore aggiungendo carta:", error);
    }
}

window.addEventListener("beforeunload", () => {
    console.log("PAGE IS RELOADING");
});

async function removeCardFromDeck(cardId) {
    const faction = deckSelect.value;

    try {
        await fetch(`${API}/decks`, {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ cardId, faction })
        });

        await loadDeckCards();
    } catch (error) {
        console.error("Errore rimuovendo carta:", error);
    }
}

init();