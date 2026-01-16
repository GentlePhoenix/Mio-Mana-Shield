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
let valuePower=document.getElementById("power");
let valueLife=document.getElementById("life");
let namePower=document.getElementById("namepower");
let nameLife=document.getElementById("namelife");
let cardType= document.getElementById("typeselector");
cardType.addEventListener("input", ()=> {
    if(cardType.value!=="creatures"){
        valuePower.style.display="none";
        valueLife.style.display="none";
        namePower.style.display="none";
        nameLife.style.display="none";
    }else{
        valuePower.style.display="block";
        valueLife.style.display="block";
        namePower.style.display="block";
        nameLife.style.display="block";
    }
});

