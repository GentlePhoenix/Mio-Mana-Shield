import express from "express";
import fs from "fs";
import cors from "cors";
import multer from "multer";
import path from "path";

const app = express();
app.use(cors());
app.use(express.json());

// Impostiamo la cartella di upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, '../backend/uploads'),
  filename: (req, file, cb) => {
    // Manteniamo il nome originale con timestamp per evitare conflitti
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    cb(null, name + '-' + Date.now() + ext);
  }
});
const upload = multer({ storage });


import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// cartella uploads reale
const uploadsPath = path.join(__dirname, "../backend/uploads");

// URL pubblico
app.use("/uploads", express.static(uploadsPath));


// Route POST /cards con file upload
app.post("/cards", upload.fields([{ name: 'image' }, { name: 'background' }]), (req, res) => {
    const fileData = req.files;
    const body = req.body;

    const card = {
        id: body.id,
        name: body.name,
        type: body.type,
        effect: body.effect,
        image: fileData.image ? '../backend/uploads/' + fileData.image[0].filename : '',
        background: fileData.background ? '../backend/uploads/' + fileData.background[0].filename : ''
    };

    if (body.type === "creatures") {
        card.power = body.power;
        card.life = body.life;
    }

    const filePath = './data/db.json';
    const db = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    db.cards.push(card);
    fs.writeFileSync(filePath, JSON.stringify(db, null, 2));

    res.json({ success: true, card });
});

// Il resto delle route rimane uguale
app.get("/cards", (req, res) => {
    const db = JSON.parse(fs.readFileSync('./data/db.json', 'utf-8'));
    res.json(db.cards);
});

app.post("/decks", (req, res) => {
    try {
        const { card, faction } = req.body;
        if (!faction) {
            return res.status(400).json({ error: "Faction is required" });
        }
        const filePath = `./data/db.json`;

        const db = JSON.parse(fs.readFileSync(filePath, "utf-8"));
        if (db.deckCards.find(entry => entry.deckId === faction && entry.cardId === card.id)) {
            db.deckCards.find(entry => entry.deckId === faction && entry.cardId === card.id).quantity += 1;
            fs.writeFileSync(filePath, JSON.stringify(db, null, 2));
            return res.json({ success: true });
        }else{
            db.deckCards.push({ deckId: faction, cardId: card.id, quantity: 1 });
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
        const deckCards = db.deckCards.filter(entry => entry.deckId === faction).map(entry => {
                const cardDetails = db.cards.find(card => card.id === entry.cardId);
                return { ...cardDetails, quantity: entry.quantity };
            });
        res.json(deckCards);
    } catch (error) {
        console.error("Error reading deck:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});

app.delete("/decks", (req, res) => {
    try {
        const { cardId, faction } = req.body;
        if (!cardId || !faction) {
            return res.status(400).json({ error: "cardId and faction are required" });
        }

        const filePath = "./data/db.json";
        const db = JSON.parse(fs.readFileSync(filePath, "utf-8"));

        const entryIndex = db.deckCards.findIndex(
            e => e.deckId === String(faction) && e.cardId === String(cardId)
        );

        if (entryIndex === -1) {
            return res.status(404).json({ error: "Card not found in deck" });
        }

        if (db.deckCards[entryIndex].quantity > 1) {
            db.deckCards[entryIndex].quantity -= 1;
        } else {
            db.deckCards.splice(entryIndex, 1);
        }

        fs.writeFileSync(filePath, JSON.stringify(db, null, 2));
        res.json({ success: true });
    } catch (err) {
        console.error("Error removing card:", err);
        res.status(500).json({ error: "Internal server error" });
    }
});

app.get("/decksList", (req, res) => {
    const db = JSON.parse(fs.readFileSync('./data/db.json', 'utf-8'));
    res.json(db.decks);
});
app.listen(3000, () => console.log("Server running"));