import express from "express";
import fs from "fs";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

app.post("/cards", (req, res) => {
    const card = req.body;
    const filePath = `./data/cards/${card.type}.json`;

    const cards = JSON.parse(fs.readFileSync(filePath, "utf-8"));
    cards.push(card);
    fs.writeFileSync(filePath, JSON.stringify(cards, null, 2));

    res.json({ success: true });
});
app.get("/cards", (req, res) => {
    const type = ["creatures", "counters", "cards-draw", "single-removals", "double-removals", "board-wipes"];
    for (let i = 0; i < type.length; i++) {
        const filePath = `./data/cards/${type[i]}.json`;
        const cards = JSON.parse(fs.readFileSync(filePath, "utf-8"));
        if (i === 0) {
            var allCards = cards;
        }
        else {
            allCards = allCards.concat(cards);
        }
    }
    res.json(allCards);
});

app.post("/decks", (req, res) => {
    try {
        const { card, faction } = req.body;
        if (!faction) {
            return res.status(400).json({ error: "Faction is required" });
        }
        const filePath = `./data/decks/${faction}.json`;

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ error: "Deck not found" });
        }

        const cards = JSON.parse(fs.readFileSync(filePath, "utf-8"));
        cards.push(card);
        fs.writeFileSync(filePath, JSON.stringify(cards, null, 2));

        res.json({ success: true });
    } catch (error) {
        console.error("Error adding card to deck:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});

app.get("/decks/:faction", (req, res) => {
    console.log("Received request for decks, with query:", req.query);
    try {
        const faction = req.params.faction;
        if (!faction) {
            return res.status(400).json({ error: "Faction parameter is required" });
        }
        const filePath = `./data/decks/${faction}.json`;
        
        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ error: "Deck not found" });
        }
        
        const cards = JSON.parse(fs.readFileSync(filePath, "utf-8"));
        res.json(cards);
    } catch (error) {
        console.error("Error reading deck:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});

app.listen(3000, () => console.log("Server running"));