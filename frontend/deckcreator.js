const faction = document.getElementById('factionselector');
const deckList = document.getElementById('deck-list');

// Verifica che gli elementi DOM esistano
if (!faction || !deckList) {
    console.error('Elementi DOM mancanti: factionselector o deck-list');
}

async function addCardToDeck(card, faction) {
    try {
        await fetch(`http://localhost:3000/decks`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ card, faction })
        });
        const factionElement = document.getElementById('factionselector');
        if (factionElement) {
            showDecks(factionElement.value);
        }
    } catch (error) {
        console.error('Error adding card to deck:', error);
    }
}

const showCards = async () => {
    const cardsContainer = document.getElementById('card-list');
    
    if (!cardsContainer) {
        console.error('Elemento card-list non trovato');
        return;
    }

    try {
        const response = await fetch('http://localhost:3000/cards');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const cards = await response.json();
        displayCards(cards);
    } catch (error) {
        console.error('Error fetching cards:', error);
    }

    function displayCards(cards) {
        const factionElement = document.getElementById('factionselector');
        if (!factionElement) {
            console.error('Elemento factionselector non trovato');
            return;
        }
        
        cards.forEach(card => {
            const cardElement = document.createElement('div');
            cardElement.className = 'card';
            cardElement.innerHTML = `
            <div class='cardContent' id='${card.id}' onclick='addCardToDeck(${JSON.stringify(card)}, "${factionElement.value}")'>
                <h3 class='cardTitle'>${card.name}</h3>
                <p class='cardDescription'>Description: ${card.type}</p>
                <div class='cardAttributes'>
                <p >${card.power}</p>
                <p >${card.life}</p>
                </div>
            </div>
            `;
            cardsContainer.appendChild(cardElement);
        });
    }
};
showCards();

const showDecks = async (factionValue) => {
    if (!deckList) {
        console.error('Elemento deck-list non trovato');
        return;
    }
    
    try {
        const response = await fetch(`http://localhost:3000/decks/${factionValue}`, {
            method: "GET",
            headers: { "Content-Type": "application/json" },
        });
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const cards = await response.json();
        displayDeckCards(cards, factionValue);
    } catch (error) {
        console.error('Error fetching deck cards:', error);
    }
};

function displayDeckCards(deckCards, factionValue) {
    if (!deckList) {
        console.error('Elemento deck-list non trovato');
        return;
    }
    
    deckList.innerHTML = "";
    deckCards.forEach(card => {
        const cardElement = document.createElement('div');
        cardElement.className = 'card';
        cardElement.innerHTML = `
        <div class='cardContent' id='${card.id}' onclick='addCardToDeck(${JSON.stringify(card)}, "${factionValue}")'>
            <h3 class='cardTitle'>${card.name}</h3>
            <p class='cardDescription'>Description: ${card.type}</p>
            <div class='cardAttributes'>
            <p >${card.power}</p>
            <p >${card.life}</p>
            <p>Quantity: ${card.quantity}</p>
            </div>
        </div>
        `;
        deckList.appendChild(cardElement);
    });
}

if (faction) {
    showDecks(faction.value);
    
    faction.addEventListener('change', () => {
        showDecks(faction.value);
    });
} else {
    console.error('Elemento factionselector non trovato');
}

const goCatalogueBtn = document.getElementById('goCatalogue');
if (goCatalogueBtn) {
    goCatalogueBtn.addEventListener('click', () => {
        window.location.href = "cardsCatalogue.html";
    });
} else {
    console.error('Elemento goCatalogue non trovato');
}

const goCardsCreatorBtn = document.getElementById('goCardsCreator');
if (goCardsCreatorBtn) {
    goCardsCreatorBtn.addEventListener('click', () => {
        window.location.href = "cardsCreator.html";
    });
} else {
    console.error('Elemento goCardsCreator non trovato');
}
    