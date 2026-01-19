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
app.get("/cards/creatures", (req, res) => {
    //const type = req.params.type;
    //const filePath = `./data/cards/${type}.json`;
    const filePath = "./data/cards/creatures";
    const cards = JSON.parse(fs.readFileSync(filePath, "utf-8"));
    res.json(cards);
});

app.listen(3000, () => console.log("Server running"));
