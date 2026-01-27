const faction = document.getElementById('factionselector');
const deckList = document.getElementById('deck-list');

// Verifica che gli elementi DOM esistano
if (!faction || !deckList) {
    console.error('Elementi DOM mancanti: factionselector o deck-list');
}

// Previeni submit di form solo se non è intenzionale
document.addEventListener('submit', (e) => {
    // Previeni submit solo se proviene da un form non gestito esplicitamente
    const form = e.target;
    if (form && !form.hasAttribute('data-allowed-submit')) {
        e.preventDefault();
        e.stopPropagation();
        return false;
    }
}, { capture: true });

async function addCardToDeck(card) {
    const factionElement = document.getElementById('factionselector');
    if (!factionElement) {
        console.error('Elemento factionselector non trovato');
        return;
    }
    
    const currentFaction = factionElement.value;
    
    try {
        const response = await fetch(`http://localhost:3000/decks`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ card, faction: currentFaction })
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        // Aggiorna il deck senza ricaricare la pagina
        showDecks(currentFaction);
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
        cards.forEach(card => {
            const cardElement = document.createElement('div');
            cardElement.className = 'card';
            const cardContent = document.createElement('div');
            cardContent.className = 'cardContent';
            cardContent.id = card.id;
            
            // Crea gli elementi del contenuto
            const cardTitle = document.createElement('h3');
            cardTitle.className = 'cardTitle';
            cardTitle.textContent = card.name;
            
            const cardDescription = document.createElement('p');
            cardDescription.className = 'cardDescription';
            cardDescription.textContent = `Description: ${card.type}`;
            
            const cardAttributes = document.createElement('div');
            cardAttributes.className = 'cardAttributes';
            
            const power = document.createElement('p');
            power.textContent = card.power;
            
            const life = document.createElement('p');
            life.textContent = card.life;
            
            cardAttributes.appendChild(power);
            cardAttributes.appendChild(life);
            
            cardContent.appendChild(cardTitle);
            cardContent.appendChild(cardDescription);
            cardContent.appendChild(cardAttributes);
            
            // Aggiungi event listener dopo aver costruito il DOM
            // Usa capture phase per intercettare l'evento prima che si propaghi
            cardContent.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                e.stopImmediatePropagation();
                
                // Chiama la funzione
                addCardToDeck(card);
                
                return false;
            }, { capture: true, passive: false });
            
            cardElement.appendChild(cardContent);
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
        const cardContent = document.createElement('div');
        cardContent.className = 'cardContent';
        cardContent.id = card.id;
        
        // Crea gli elementi del contenuto
        const cardTitle = document.createElement('h3');
        cardTitle.className = 'cardTitle';
        cardTitle.textContent = card.name;
        
        const cardDescription = document.createElement('p');
        cardDescription.className = 'cardDescription';
        cardDescription.textContent = `Description: ${card.type}`;
        
        const cardAttributes = document.createElement('div');
        cardAttributes.className = 'cardAttributes';
        
        const power = document.createElement('p');
        power.textContent = card.power;
        
        const life = document.createElement('p');
        life.textContent = card.life;
        
        const quantity = document.createElement('p');
        quantity.textContent = `Quantity: ${card.quantity}`;
        
        cardAttributes.appendChild(power);
        cardAttributes.appendChild(life);
        cardAttributes.appendChild(quantity);
        
        cardContent.appendChild(cardTitle);
        cardContent.appendChild(cardDescription);
        cardContent.appendChild(cardAttributes);
        
        // Aggiungi event listener dopo aver costruito il DOM
        // Usa capture phase per intercettare l'evento prima che si propaghi
        cardContent.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
            
            // Chiama la funzione
            addCardToDeck(card);
            
            return false;
        }, { capture: true, passive: false });
        
        cardElement.appendChild(cardContent);
        deckList.appendChild(cardElement);
    });
}

if (faction) {
    showDecks(faction.value);
    
    faction.addEventListener('change', (e) => {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        showDecks(faction.value);
        return false;
    });
} else {
    console.error('Elemento factionselector non trovato');
}

// Previeni il comportamento di default del button save-deck
const saveDeckBtn = document.getElementById('save-deck');
if (saveDeckBtn) {
    saveDeckBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        // Qui puoi aggiungere la logica per salvare il deck se necessario
    });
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
    