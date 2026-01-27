import express from "express";
import fs from "fs";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

app.post("/cards", (req, res) => {
    const card = req.body;
    const filePath = `./data/cards/db.json`;

    const db = JSON.parse(fs.readFileSync(filePath, "utf-8"));
    db.cards.push(card);
    fs.writeFileSync(filePath, JSON.stringify(db, null, 2));

    res.json({ success: true });
});
app.get("/cards", (req, res) => {
        const filePath = `./data/cards/db.json`;
        const db = JSON.parse(fs.readFileSync(filePath, "utf-8"));
        const allCards = db.cards;
        res.json(allCards);
});

app.post("/decks", (req, res) => {
    try {
        const { card, faction } = req.body;
        if (!faction) {
            return res.status(400).json({ error: "Faction is required" });
        }
        const filePath = `./data/decks/db.json`;

        const db = JSON.parse(fs.readFileSync(filePath, "utf-8"));
        if (db.decks.find(entry => entry.deckId === faction && entry.cardId === card.id)) {
            db.decks.find(entry => entry.deckId === faction && entry.cardId === card.id).quantity += 1;
            fs.writeFileSync(filePath, JSON.stringify(db, null, 2));
            return res.json({ success: true });
        }else{
            db.decks.push({ deckId: faction, cardId: card.id, quantity: 1 });
            fs.writeFileSync(filePath, JSON.stringify(db, null, 2));
            res.json({ success: true });
        }
    } catch (error) {
        console.error("Error adding card to deck:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});

app.get("/decks/:faction", (req, res) => {
    try {
        const faction = req.params.faction;
        if (!faction) {
            return res.status(400).json({ error: "Faction parameter is required" });
        }
        const filePath = `./data/db.json`;
        
        const db = JSON.parse(fs.readFileSync(filePath, "utf-8"));
        const factionDecks = db.decks.filter(entry => entry.deckId === faction);
        const idCardsToFetch = factionDecks.map(entry => { return { cardId: entry.cardId, quantity: entry.quantity }; });
        const cardsToFetch = idCardsToFetch.map(idCard => {
            return db.cards.find(card => card.id === idCard.cardId);
        });


        res.json({ cards: cardsToFetch });
    } catch (error) {
        console.error("Error reading deck:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});

app.listen(3000, () => console.log("Server running"));