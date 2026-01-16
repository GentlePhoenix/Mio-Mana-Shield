document.getElementById("cardForm").addEventListener("submit", async e => {
    e.preventDefault();
const card={};
    const form = e.target;
    if (form.type.value === "creatures") {
        card = {
            id: form.id.value,
            name: form.name.value,
            power: form.power.value,
            life: form.life.value,
            effect: form.effect.value,
            image: form.image.value
        };
    }else if(form.type.value === "counters"){
        card = {
            id: form.id.value,
            name: form.name.value,
            effect: form.effect.value,
            image: form.image.value
        }
    }else if(form.type.value === "single-removals"){
        card = {
            id: form.id.value,
            name: form.name.value,
            effect: form.effect.value,
            image: form.image.value
        }
    }else if(form.type.value === "double-removals"){
        card = {
            id: form.id.value,
            name: form.name.value,
            effect: form.effect.value,
            image: form.image.value
        }
    }else if(form.type.value === "cards-draw"){
        card = {
            id: form.id.value,
            name: form.name.value,
            effect: form.effect.value,
            image: form.image.value
        }
    }else if(form.type.value === "board-wipes"){
        card = {
            id: form.id.value,
            name: form.name.value,
            effect: form.effect.value,
            image: form.image.value
        }
    }

    await fetch("http://localhost:3000/cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(card)
    });

    alert("Carta salvata!");
});
let cardPower=document.getElementById("power");
let cardLife=document.getElementById("life");
let cardType= document.getElementById("typeselector");
cardType.addEventListener("input", ()=> {
    if(cardType.value!=="creatures"){
        cardPower.style.display="none";
        cardLife.style.display="none"

    }else{
        cardPower.style.display="block";
        cardLife.style.display="block"
    }
});

