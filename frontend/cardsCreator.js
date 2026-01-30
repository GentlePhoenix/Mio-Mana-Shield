const API = "http://localhost:3000";
let editingCardId = null;
let currentPreviewImageUrl = "";
let currentPreviewBackgroundUrl = "";
let objectUrlImage = null;
let objectUrlBackground = null;

function imagePathToUrl(path) {
    if (!path) return "";
    if (path.startsWith("http")) return path;
    const filename = path.split("/").pop();
    return `${API}/uploads/${filename}`;
}

function updateCardPreview() {
    const form = document.getElementById("cardForm");
    const cardEl = document.getElementById("cardPreview");
    const titleEl = document.getElementById("previewTitle");
    const imageEl = document.getElementById("previewImage");
    const effectEl = document.getElementById("previewEffect");
    const powerEl = document.getElementById("previewPower");
    const lifeEl = document.getElementById("previewLife");

    const name = form.name.value.trim() || "Nome carta";
    const effect = form.effect.value.trim() || "Effetto";
    const type = form.type.value;
    const power = form.power.value;
    const life = form.life.value;
    const isCreature = type === "creatures";

    titleEl.textContent = name;
    effectEl.textContent = effect;
    powerEl.textContent = isCreature ? power : "";
    lifeEl.textContent = isCreature ? life : "";

    if (form.image.files && form.image.files[0]) {
        if (objectUrlImage) URL.revokeObjectURL(objectUrlImage);
        objectUrlImage = URL.createObjectURL(form.image.files[0]);
        imageEl.src = objectUrlImage;
    } else if (currentPreviewImageUrl) {
        imageEl.src = currentPreviewImageUrl;
    } else {
        imageEl.src = "";
        imageEl.alt = name;
    }
    imageEl.alt = name;

    if (form.background.files && form.background.files[0]) {
        if (objectUrlBackground) URL.revokeObjectURL(objectUrlBackground);
        objectUrlBackground = URL.createObjectURL(form.background.files[0]);
        cardEl.style.backgroundImage = `url(${objectUrlBackground})`;
    } else if (currentPreviewBackgroundUrl) {
        cardEl.style.backgroundImage = `url(${currentPreviewBackgroundUrl})`;
    } else {
        cardEl.style.backgroundImage = "";
    }
}

function getEditIdFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return params.get("edit");
}

async function loadCardForEdit(id) {
    const res = await fetch(`${API}/cards/${encodeURIComponent(id)}`);
    if (!res.ok) throw new Error("Carta non trovata");
    return res.json();
}

function fillForm(card) {
    document.querySelector('input[name="id"]').value = card.id;
    document.querySelector('input[name="name"]').value = card.name || "";
    document.querySelector('input[name="effect"]').value = card.effect || "";
    document.querySelector('select[name="type"]').value = card.type || "creatures";
    if (card.type === "creatures") {
        document.getElementById("power").value = card.power || "";
        document.getElementById("life").value = card.life || "";
    }
    togglePowerLife(card.type);
    const imgLabel = document.querySelector('input[name="image"]').parentElement;
    const bgLabel = document.querySelector('input[name="background"]').parentElement;
    if (!imgLabel.querySelector(".optional-hint")) {
        const h = document.createElement("span");
        h.className = "optional-hint";
        h.textContent = " (lascia vuoto per mantenere)";
        imgLabel.appendChild(h);
    }
    if (!bgLabel.querySelector(".optional-hint")) {
        const h = document.createElement("span");
        h.className = "optional-hint";
        h.textContent = " (lascia vuoto per mantenere)";
        bgLabel.appendChild(h);
    }
    document.querySelector('input[name="image"]').removeAttribute("required");
    document.querySelector('input[name="background"]').removeAttribute("required");
    currentPreviewImageUrl = imagePathToUrl(card.image);
    currentPreviewBackgroundUrl = imagePathToUrl(card.background);
    updateCardPreview();
}

function togglePowerLife(type) {
    const isCreature = type === "creatures";
    valuePower.disabled = !isCreature;
    valueLife.disabled = !isCreature;
    namePower.style.display = isCreature ? "block" : "none";
    nameLife.style.display = isCreature ? "block" : "none";
}

document.getElementById("cardForm").addEventListener("submit", async e => {
    e.preventDefault();
    const form = e.target;

    const formData = new FormData();
    formData.append("id", form.id.value);
    formData.append("name", form.name.value);
    formData.append("effect", form.effect.value);
    formData.append("type", form.type.value);
    if (form.type.value === "creatures") {
        formData.append("power", form.power.value);
        formData.append("life", form.life.value);
    }
    if (form.image.files.length) formData.append("image", form.image.files[0]);
    if (form.background.files.length) formData.append("background", form.background.files[0]);

    try {
        const url = editingCardId
            ? `${API}/cards/${encodeURIComponent(editingCardId)}`
            : `${API}/cards`;
        const method = editingCardId ? "PUT" : "POST";
        const response = await fetch(url, { method, body: formData });

        if (!response.ok) throw new Error(`Errore: ${response.status} ${response.statusText}`);

        alert(editingCardId ? "Carta aggiornata!" : "Carta salvata!");
        if (editingCardId) {
            window.location.href = "cardsCatalogue.html";
        } else {
            form.reset();
            currentPreviewImageUrl = "";
            currentPreviewBackgroundUrl = "";
            if (objectUrlImage) {
                URL.revokeObjectURL(objectUrlImage);
                objectUrlImage = null;
            }
            if (objectUrlBackground) {
                URL.revokeObjectURL(objectUrlBackground);
                objectUrlBackground = null;
            }
            updateCardPreview();
        }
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
    togglePowerLife(cardType.value);
    updateCardPreview();
});

document.querySelector('input[name="name"]').addEventListener("input", updateCardPreview);
document.querySelector('input[name="effect"]').addEventListener("input", updateCardPreview);
document.getElementById("power").addEventListener("input", updateCardPreview);
document.getElementById("life").addEventListener("input", updateCardPreview);
document.querySelector('input[name="image"]').addEventListener("change", updateCardPreview);
document.querySelector('input[name="background"]').addEventListener("change", updateCardPreview);

(async function init() {
    updateCardPreview();
    const editId = getEditIdFromUrl();
    if (editId) {
        editingCardId = editId;
        try {
            const card = await loadCardForEdit(editId);
            fillForm(card);
            document.querySelector("#cardForm h1").textContent = "Modifica carta";
        } catch (err) {
            alert("Carta non trovata. Creazione nuova carta.");
            editingCardId = null;
        }
    }
})();

document.getElementById('goCatalogue').addEventListener('click', () => {
    window.location.href = "cardsCatalogue.html";
});

document.getElementById('goDeckCreator').addEventListener('click', () => {
    window.location.href = "deckCreator.html";
});