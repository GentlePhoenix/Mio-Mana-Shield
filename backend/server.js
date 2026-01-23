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

app.post("/decks/:faction", (req, res) => {
    const card = req.body;
    const faction = req.params.faction;
    const filePath = `./data/decks/${faction}.json`;

    const cards = JSON.parse(fs.readFileSync(filePath, "utf-8"));
    cards.push(card);
    fs.writeFileSync(filePath, JSON.stringify(cards, null, 2));

    res.json({ success: true });
});

app.listen(3000, () => console.log("Server running"));