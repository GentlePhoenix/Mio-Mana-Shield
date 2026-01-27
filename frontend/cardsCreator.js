document.getElementById("cardForm").addEventListener("submit", async e => {
    e.preventDefault();
    let card = {};
    const form = e.target;
    if (form.type.value === "creatures") {
        card = {
            id: form.id.value,
            name: form.name.value,
            power: form.power.value,
            life: form.life.value,
            type: form.type.value,
            effect: form.effect.value,
            image: form.image.value
        };
    } else {
        card = {
            id: form.id.value,
            name: form.name.value,
            type: form.type.value,
            effect: form.effect.value,
            image: form.image.value
        };
    }

    try {
        const response = await fetch("http://localhost:3000/cards", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(card)
        });

        if (!response.ok) {
            throw new Error(`Errore: ${response.status} ${response.statusText}`);
        }

        alert("Carta salvata!");
        form.reset();
    } catch (error) {
        alert(`Errore nel salvataggio: ${error.message}`);
    }
});

let valuePower = document.getElementById("power");
let valueLife = document.getElementById("life");
let namePower = document.getElementById("namepower");
let nameLife = document.getElementById("namelife");
let cardType = document.getElementById("typeselector");

cardType.addEventListener("input", () => {
    if (cardType.value !== "creatures") {
        valuePower.disabled = true;
        valueLife.disabled = true;
        namePower.style.display = "none";
        nameLife.style.display = "none";
    } else {
        valuePower.disabled = false;
        valueLife.disabled = false;
        namePower.style.display = "block";
        nameLife.style.display = "block";
    }
});

document.getElementById('goCatalogue').addEventListener('click', () => {
    window.location.href = "cardsCatalogue.html";
});

document.getElementById('goDeckCreator').addEventListener('click', () => {
    window.location.href = "deckCreator.html";
});