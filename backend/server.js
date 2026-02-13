import express from "express";
import http from "http";
import fs from "fs";
import cors from "cors";
import multer from "multer";
import path from "path";
import bcrypt from "bcryptjs";
import initSockets from "./sockets/index.js";
import fetch from "node-fetch"; 

const app = express();
const server = http.createServer(app);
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

const dbPath = path.join(__dirname, "data", "db.json");

initSockets(server, { dbPath });

function readDb() {
    return JSON.parse(fs.readFileSync(dbPath, "utf-8"));
}

function writeDb(db) {
    fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
}

function getUserIndexById(db, userId) {
    return (db.users || []).findIndex((u) => Number(u.id) === Number(userId));
}

function toAvatarUrl(avatarId) {
    const padded = String(Math.max(1, Number(avatarId) || 1)).padStart(3, "0");
    return `assets/avatar-images/mana-shield-avatar-${padded}.jpg`;
}

function toFrameUrl(frameId) {
    const padded = String(Math.max(1, Number(frameId) || 1)).padStart(3, "0");
    return `assets/frame-images/mana-shield-frame-${padded}.png`;
}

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

    const db = JSON.parse(fs.readFileSync(dbPath, 'utf-8'));
    db.cards.push(card);
    fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));

    res.json({ success: true, card });
});

app.get("/cards", (req, res) => {
    const db = JSON.parse(fs.readFileSync(dbPath, 'utf-8'));
    res.json(db.cards);
});

app.get("/cards/:id", (req, res) => {
    const db = JSON.parse(fs.readFileSync(dbPath, 'utf-8'));
    const card = db.cards.find(c => c.id === req.params.id);
    if (!card) return res.status(404).json({ error: "Card not found" });
    res.json(card);
});

app.put("/cards/:id", upload.fields([{ name: 'image' }, { name: 'background' }]), (req, res) => {
    const fileData = req.files || {};
    const body = req.body;
    const cardId = req.params.id;

    const db = JSON.parse(fs.readFileSync(dbPath, 'utf-8'));
    const index = db.cards.findIndex(c => c.id === cardId);
    if (index === -1) return res.status(404).json({ error: "Card not found" });

    const existing = db.cards[index];
    const card = {
        id: body.id || existing.id,
        name: body.name || existing.name,
        type: body.type || existing.type,
        effect: body.effect !== undefined ? body.effect : existing.effect,
        image: fileData.image ? '../backend/uploads/' + fileData.image[0].filename : existing.image,
        background: fileData.background ? '../backend/uploads/' + fileData.background[0].filename : existing.background
    };
    if (body.type === "creatures" || existing.type === "creatures") {
        card.power = body.power !== undefined ? body.power : existing.power;
        card.life = body.life !== undefined ? body.life : existing.life;
    }

    db.cards[index] = card;
    fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
    res.json({ success: true, card });
});

app.post("/decks", (req, res) => {
    try {
        const { card, faction } = req.body;
        if (!faction) {
            return res.status(400).json({ error: "Faction is required" });
        }
        const db = JSON.parse(fs.readFileSync(dbPath, "utf-8"));
        if (db.deckCards.find(entry => entry.deckId === faction && entry.cardId === card.id)) {
            db.deckCards.find(entry => entry.deckId === faction && entry.cardId === card.id).quantity += 1;
            fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
            return res.json({ success: true });
        } else {
            db.deckCards.push({ deckId: faction, cardId: card.id, quantity: 1 });
            fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
            res.json({ success: true });
        }
    } catch (error) {
        console.error("Error adding card to deck:", error);
        res.status(500).json({ error: "Internal server error" });
    }
});

app.get("/decks/:faction", (req, res) => {
    try {
        const { faction } = req.params;
        if (!faction) {
            return res.status(400).json({ error: "Faction parameter is required" });
        }

        const db = JSON.parse(fs.readFileSync(dbPath, "utf-8"));

        const deckCards = db.deckCards
            .filter(entry => entry.deckId === faction)
            .map(entry => {
                const cardDetails = db.cards.find(
                    card => card.id === entry.cardId
                );

                if (!cardDetails) {
                    return null; // carta mancante nel db
                }

                return {
                    ...cardDetails,   // TUTTI i campi della carta
                    quantity: entry.quantity
                };
            })
            .filter(Boolean); // rimuove eventuali null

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

        const db = JSON.parse(fs.readFileSync(dbPath, "utf-8"));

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

        fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
        res.json({ success: true });
    } catch (err) {
        console.error("Error removing card:", err);
        res.status(500).json({ error: "Internal server error" });
    }
});

app.get("/decksList", (req, res) => {
    const db = JSON.parse(fs.readFileSync(dbPath, 'utf-8'));
    res.json(db.decks);
});

// Leggi profilo utente (username, league, rank, goldCoins, ecc.) per coerenza tra pagine
app.get("/api/users/:id", (req, res) => {
    try {
        const userId = Number(req.params.id);
        if (!Number.isFinite(userId)) {
            return res.status(400).json({ success: false, error: "Invalid user id" });
        }
        const db = JSON.parse(fs.readFileSync(dbPath, "utf-8"));
        const users = db.users || [];
        const user = users.find(u => Number(u.id) === userId);
        if (!user) {
            return res.status(404).json({ success: false, error: "User not found" });
        }
        const { password, ...userWithoutPassword } = user;
        res.json({ success: true, user: userWithoutPassword });
    } catch (err) {
        console.error("Get user error:", err);
        res.status(500).json({ success: false, error: "Errore server" });
    }
});

// Aggiorna progressi utente (avatar, frame, deck, gold, ecc.)
app.patch("/api/users/:id", (req, res) => {
    try {
        const userId = Number(req.params.id);
        if (!Number.isFinite(userId)) {
            return res.status(400).json({ success: false, error: "Invalid user id" });
        }

        const db = JSON.parse(fs.readFileSync(dbPath, "utf-8"));
        const users = db.users || [];
        const idx = users.findIndex(u => Number(u.id) === userId);
        if (idx === -1) {
            return res.status(404).json({ success: false, error: "User not found" });
        }

        const user = users[idx];
        const updatableFields = [
            "goldCoins",
            "selectedAvatar",
            "selectedFrame",
            "selectedDeck",
            "unlockedAvatars",
            "unlockedFrames",
            "unlockedDecks"
        ];

        updatableFields.forEach((field) => {
            if (Object.prototype.hasOwnProperty.call(req.body, field)) {
                user[field] = req.body[field];
            }
        });

        db.users[idx] = user;
        fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));

        const { password, ...userWithoutPassword } = user;
        res.json({ success: true, user: userWithoutPassword });
    } catch (err) {
        console.error("Update user error:", err);
        res.status(500).json({ success: false, error: "Errore server" });
    }
});

// Roulette: assegna coins in base al premio (1-8)
const ROULETTE_COINS_BY_PRIZE = {
    1: 100,
    2: 50,
    3: 30,
    4: 20,
    5: 10,
    6: 5,
    7: 3,
    8: 1
};

app.post("/api/roulette/reward", (req, res) => {
    try {
        const userId = Number(req.body.userId);
        const prizeNumber = Number(req.body.prizeNumber);

        if (!Number.isFinite(userId)) {
            return res.status(400).json({ success: false, error: "Invalid user id" });
        }

        if (!Number.isFinite(prizeNumber) || prizeNumber < 1 || prizeNumber > 8) {
            return res.status(400).json({ success: false, error: "Invalid prize number" });
        }

        const coinsAwarded = ROULETTE_COINS_BY_PRIZE[prizeNumber] || 0;
        const db = JSON.parse(fs.readFileSync(dbPath, "utf-8"));
        const users = db.users || [];
        const idx = users.findIndex(u => Number(u.id) === userId);
        if (idx === -1) {
            return res.status(404).json({ success: false, error: "User not found" });
        }

        const user = users[idx];
        user.goldCoins = (user.goldCoins || 0) + coinsAwarded;
        users[idx] = user;
        db.users = users;
        fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));

        const { password, ...userWithoutPassword } = user;
        res.json({ success: true, user: userWithoutPassword, coinsAwarded });
    } catch (err) {
        console.error("Roulette reward error:", err);
        res.status(500).json({ success: false, error: "Errore server" });
    }
});

// Sessioni attive: un solo accesso per account (username -> sessionId)
const activeSessions = {};

function generateSessionId() {
    return 's_' + Date.now() + '_' + Math.random().toString(36).slice(2, 12);
}

// Registrazione: crea un nuovo utente nel db
app.post("/api/register", (req, res) => {
    try {
        const username = req.body.username != null ? String(req.body.username).trim() : "";
        const password = req.body.password != null ? String(req.body.password) : "";
        const email = req.body.email != null ? String(req.body.email).trim() : "";

        if (!username || !password) {
            return res.status(400).json({ success: false, error: "Username e password richiesti" });
        }

        if (password.length < 6) {
            return res.status(400).json({ success: false, error: "Password troppo corta" });
        }

        const db = JSON.parse(fs.readFileSync(dbPath, "utf-8"));
        const users = db.users || [];
        const exists = users.find(
            (u) => String(u.username).toLowerCase() === String(username).toLowerCase()
        );
        if (exists) {
            return res.status(409).json({ success: false, error: "Username già esistente" });
        }

        const nextId = users.length
            ? Math.max(...users.map(u => Number(u.id) || 0)) + 1
            : 1;

        const newUser = {
            id: nextId,
            username,
            password: bcrypt.hashSync(password, 10),
            league: "Wood",
            rank: 0,
            goldCoins: 0,
            selectedAvatar: 1,
            selectedFrame: 1,
            selectedDeck: 1,
            unlockedAvatars: [],
            unlockedFrames: [],
            unlockedDecks: []
        };

        if (email) {
            newUser.email = email;
        }

        users.push(newUser);
        db.users = users;
        fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));

        const { password: _, ...userWithoutPassword } = newUser;
        res.json({ success: true, user: userWithoutPassword });
    } catch (err) {
        console.error("Register error:", err);
        res.status(500).json({ success: false, error: "Errore server" });
    }
});

// Login: verifica username/password (le password nel db sono salvate come hash bcrypt).
// Se lo stesso account si logga di nuovo, la nuova sessione sostituisce la precedente
// (rimane comunque UNA sola sessione attiva per account).
app.post("/api/login", async (req, res) => {
    try {
        const username = req.body.username != null ? String(req.body.username).trim() : "";
        const password = req.body.password != null ? String(req.body.password) : "";
        if (!username || !password) {
            return res.status(400).json({ success: false, error: "Username e password richiesti" });
        }
        const db = JSON.parse(fs.readFileSync(dbPath, "utf-8"));
        const users = db.users || [];
        const user = users.find(
            (u) => String(u.username).toLowerCase() === String(username).toLowerCase()
        );
        if (!user || !user.password) {
            return res.status(401).json({ success: false, error: "Credenziali non valide" });
        }
        const userKey = String(user.username).toLowerCase();
        const storedPassword = user.password;
        const isHash = typeof storedPassword === "string" && /^\$2[ab]\$\d{2}\$/.test(storedPassword);
        let passwordMatch = false;
        if (isHash) {
            passwordMatch = bcrypt.compareSync(password, storedPassword);
        } else {
            // Compatibilità: password ancora in chiaro nel db (migrazione)
            passwordMatch = password === storedPassword;
            if (passwordMatch) {
                // Salva l'hash nel db così la prossima volta useremo solo bcrypt
                const hashed = bcrypt.hashSync(password, 10);
                const idx = db.users.findIndex((u) => String(u.username).toLowerCase() === userKey);
                if (idx !== -1) {
                    db.users[idx].password = hashed;
                    fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
                }
            }
        }
        if (!passwordMatch) {
            return res.status(401).json({ success: false, error: "Credenziali non valide" });
        }
        const key = userKey;
        // Ultimo login vince: sovrascriviamo l'eventuale sessione precedente
        const sessionId = generateSessionId();
        activeSessions[key] = sessionId;
        const { password: _, ...userWithoutPassword } = user;
        res.json({ success: true, user: userWithoutPassword, sessionId });
    } catch (err) {
        console.error("Login error:", err);
        res.status(500).json({ success: false, error: "Errore server" });
    }
});

// Logout: libera la sessione così l'utente può fare login di nuovo da un altro dispositivo
app.post("/api/logout", (req, res) => {
    try {
        const { username } = req.body;
        if (!username) {
            return res.status(400).json({ success: false, error: "Username richiesto" });
        }
        const key = String(username).toLowerCase();
        delete activeSessions[key];
        res.json({ success: true });
    } catch (err) {
        console.error("Logout error:", err);
        res.status(500).json({ success: false, error: "Errore server" });
    }
});
// dopo aver installato: npm install node-fetch

// Mappa ID pacchetto -> prezzo
const PACK_PRICES = {
  "coin-pack-1": "0.99",
  "coin-pack-2": "4.99",
  "coin-pack-3": "9.99",
  "coin-pack-4": "24.99",
  "coin-pack-5": "49.99",
  "coin-pack-6": "99.99",
};

// Ottieni access token PayPal
async function getPayPalAccessToken() {
  const auth = Buffer.from(
    process.env.PAYPAL_CLIENT_ID + ":" + process.env.PAYPAL_CLIENT_SECRET
  ).toString("base64");

  const res = await fetch("https://api-m.sandbox.paypal.com/v1/oauth2/token", {
    method: "POST",
    headers: {
      "Authorization": `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  const data = await res.json();
  if (!res.ok) {
    console.error("PayPal token error:", data);
    throw new Error("PayPal token error");
  }
  return data.access_token;
}

// Crea ordine
app.post("/api/paypal/create-order", async (req, res) => {
  try {
    const { packId } = req.body;

    if (!PACK_PRICES[packId]) {
      return res.status(400).json({ error: "Invalid packId" });
    }

    const accessToken = await getPayPalAccessToken();

    const orderRes = await fetch("https://api-m.sandbox.paypal.com/v2/checkout/orders", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [
          {
            amount: {
              currency_code: "USD",
              value: PACK_PRICES[packId],
            },
          },
        ],
      }),
    });

    const orderData = await orderRes.json();
    if (!orderRes.ok) {
      console.error("PayPal create order error:", orderData);
      return res.status(500).json({ error: "Error creating PayPal order" });
    }

    res.json({ id: orderData.id });
  } catch (err) {
    console.error("create-order error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// Cattura pagamento + aggiungi coins
app.post("/api/paypal/capture-order", async (req, res) => {
  try {
    const { orderId, userId, packId } = req.body;

    if (!PACK_PRICES[packId]) {
      return res.status(400).json({ error: "Invalid packId" });
    }

    const accessToken = await getPayPalAccessToken();

    const captureRes = await fetch(
      `https://api-m.sandbox.paypal.com/v2/checkout/orders/${orderId}/capture`,
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    const captureData = await captureRes.json();
    if (!captureRes.ok) {
      console.error("PayPal capture error:", captureData);
      return res.status(500).json({ error: "Error capturing PayPal order" });
    }

    // Se arrivo qui, pagamento OK → aggiorno goldCoins utente
    const db = JSON.parse(fs.readFileSync(dbPath, "utf-8"));
    const users = db.users || [];
    const idx = users.findIndex(u => Number(u.id) === Number(userId));
    if (idx === -1) {
      return res.status(404).json({ error: "User not found" });
    }

    const user = users[idx];

    // Decidi quante monete dare per ogni pacchetto
    const coinsByPack = {
      "coin-pack-1": 100,
      "coin-pack-2": 600,
      "coin-pack-3": 1400,
      "coin-pack-4": 4000,
      "coin-pack-5": 9000,
      "coin-pack-6": 20000,
    };

    const addCoins = coinsByPack[packId] || 0;
    user.goldCoins = (user.goldCoins || 0) + addCoins;

    db.users[idx] = user;
    fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));

    const { password, ...userWithoutPassword } = user;
    res.json({ success: true, user: userWithoutPassword });
  } catch (err) {
    console.error("capture-order error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

app.get("/api/avatarFrame/:id", (req, res) => {
    try {
        const userId = Number(req.params.id);
        if (!Number.isFinite(userId)) {
            return res.status(400).json({ success: false, error: "Invalid user id" });
        }
        const db = readDb();
        const user = (db.users || []).find(u => Number(u.id) === userId);
        if (!user) {
            return res.status(404).json({ success: false, error: "User not found" });
        }
        const selectedAvatar = Number(user.selectedAvatar) || 1;
        const selectedFrame = Number(user.selectedFrame) || 1;
        res.json({
            success: true,
            selectedAvatar,
            selectedFrame,
            avatar: toAvatarUrl(selectedAvatar),
            frame: toFrameUrl(selectedFrame)
        });
    }catch (err) {
        console.error("Get avatar/frame error:", err);
        res.status(500).json({ success: false, error: "Errore server" });
    }
});

app.patch("/api/avatarFrame/:id/avatar", (req, res) => {
    try {
        const userId = Number(req.params.id);
        const avatarId = Number(req.body.avatarId);
        if (!Number.isFinite(userId) || userId <= 0) {
            return res.status(400).json({ success: false, error: "Invalid user id" });
        }
        if (!Number.isFinite(avatarId) || avatarId <= 0) {
            return res.status(400).json({ success: false, error: "Invalid avatar id" });
        }

        const db = readDb();
        const idx = getUserIndexById(db, userId);
        if (idx === -1) {
            return res.status(404).json({ success: false, error: "User not found" });
        }

        db.users[idx].selectedAvatar = avatarId;
        writeDb(db);

        const user = db.users[idx];
        const { password, ...userWithoutPassword } = user;
        res.json({
            success: true,
            user: userWithoutPassword,
            selectedAvatar: avatarId,
            avatar: toAvatarUrl(avatarId)
        });
    } catch (err) {
        console.error("Update avatar error:", err);
        res.status(500).json({ success: false, error: "Errore server" });
    }
});

app.patch("/api/avatarFrame/:id/frame", (req, res) => {
    try {
        const userId = Number(req.params.id);
        const frameId = Number(req.body.frameId);
        if (!Number.isFinite(userId) || userId <= 0) {
            return res.status(400).json({ success: false, error: "Invalid user id" });
        }
        if (!Number.isFinite(frameId) || frameId <= 0) {
            return res.status(400).json({ success: false, error: "Invalid frame id" });
        }

        const db = readDb();
        const idx = getUserIndexById(db, userId);
        if (idx === -1) {
            return res.status(404).json({ success: false, error: "User not found" });
        }

        db.users[idx].selectedFrame = frameId;
        writeDb(db);

        const user = db.users[idx];
        const { password, ...userWithoutPassword } = user;
        res.json({
            success: true,
            user: userWithoutPassword,
            selectedFrame: frameId,
            frame: toFrameUrl(frameId)
        });
    } catch (err) {
        console.error("Update frame error:", err);
        res.status(500).json({ success: false, error: "Errore server" });
    }
});

server.listen(3000, () => console.log("Server running"));
