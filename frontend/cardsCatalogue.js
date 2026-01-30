
const showCards = async () => {
    const cardsContainer = document.getElementById('cardsContainer');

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
            cardElement.dataset.cardId = card.id;
            cardElement.style.backgroundImage = `url(${card.background || ''})`;
            cardElement.innerHTML = `
            <div class='cardContent'>
                <h3 class='cardTitle'>${card.name}</h3>
                <img class="cardImage" src="${card.image}" alt="${card.name}" />
                <p class='cardDescription'>${card.effect}</p>
                <div class='cardAttributes'>
                <p >${card.power || ''}</p>
                <p >${card.life || ''}</p>
                </div>
            </div>
            `;
            cardElement.addEventListener('click', () => {
                window.location.href = `cardsCreator.html?edit=${encodeURIComponent(card.id)}`;
            });
            cardsContainer.appendChild(cardElement);
        });
    }
};

showCards();

document.getElementById('goCardsCreator').addEventListener('click', () => {
    window.location.href = "cardsCreator.html";
});

document.getElementById('goDeckCreator').addEventListener('click', () => {
    window.location.href = "deckCreator.html";
});
