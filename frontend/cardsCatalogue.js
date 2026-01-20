
const showCreatures = async () => {
    const cardsContainer = document.getElementById('cardsContainer');

    try {
        const response = await fetch('http://localhost:3000/cards/creatures');
        const creatures = await response.json();
        displayCards(creatures);
    } catch (error) {
        console.error('Error fetching cards:', error);
    }

    function displayCards(creatures) {
        console.log(creatures);

        creatures.forEach(card => {
            const cardElement = document.createElement('div');
            cardElement.className = 'card';
            cardElement.innerHTML = `
            <div class='cardContent'>
                <h3 class='cardTitle'>${card.name}</h3>
                <p class='cardDescription'>Type: ${card.type}</p>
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

showCreatures();
