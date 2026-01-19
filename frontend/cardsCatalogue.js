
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
                <h3>${card.name}</h3>
                <p>Type: ${card.type}</p>
                <p>Power: ${card.power}</p>
                <p>Life: ${card.life}</p>
            `;
            cardsContainer.appendChild(cardElement);
        });
    }
};

showCreatures();
