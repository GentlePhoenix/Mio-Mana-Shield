const faction = document.getElementById('factionselector');
const deckList = document.getElementById('deck-list');


async function addCardToDeck(card, faction) {
    await fetch(`http://localhost:3000/decks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ card, faction })
    });
    showDecks(faction);
};

const showCards = async () => {
    const cardsContainer = document.getElementById('card-list');

    try {
        const response = await fetch('http://localhost:3000/cards');
        const cards = await response.json();
        displayCards(cards);
    } catch (error) {
        console.error('Error fetching cards:', error);
    }

    function displayCards(cards) {
        cards.forEach(card => {
            const cardElement = document.createElement('div');
            cardElement.className = 'card';
            cardElement.innerHTML = `
            <div class='cardContent' id='${card.id}' onclick='addCardToDeck(${JSON.stringify(card)}, "${faction.value}")'>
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

const showDecks = async (faction) => {
    try {
        const response = await fetch(`http://localhost:3000/decks/${faction}`, {
            method: "GET",
            headers: { "Content-Type": "application/json" },
        });
        const cards = await response.json();
        displayDeckCards(cards);
    } catch (error) {
        console.error('Error fetching cards:', error);
    }
};

function displayDeckCards(deckCards) {
    deckList.innerHTML = "";
        deckCards.forEach(card => {
            const cardElement = document.createElement('div');
            cardElement.className = 'card';
            cardElement.innerHTML = `
            <div class='cardContent' id='${card.id}' onclick='addCardToDeck(${JSON.stringify(card)}, "${faction.value}")'>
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
    };
showDecks(faction.value);

faction.addEventListener('change', () => {
    showDecks(faction.value);
});

document.getElementById('goCatalogue').addEventListener('click', () => {
    window.location.href = "cardsCatalogue.html";
});

document.getElementById('goCardsCreator').addEventListener('click', () => {
    window.location.href = "cardsCreator.html";
});
    