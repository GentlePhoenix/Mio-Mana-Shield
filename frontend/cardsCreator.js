//import { creature } from './card.js';
//import { counter } from './card.js';
//import { singleRemoval } from './card.js';
//import { doubleRemoval } from './card.js';
//import { cardsDraw } from './card.js';
//import { boardWipe } from './card.js';

document.getElementById("cardForm").addEventListener("submit", async e => {
    e.preventDefault();

    const form = e.target;
    const card = {
        id: form.id.value,
        name: form.name.value,
        type: form.type.value
    };

    await fetch("http://localhost:3000/cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(card)
    });

    alert("Carta salvata!");
});

