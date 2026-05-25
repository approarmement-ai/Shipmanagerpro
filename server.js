const express = require('express');
const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'database.sqlite');

app.use(express.json());
app.use(express.static(__dirname));

const db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
        console.error(err.message);
    }
    db.run(`CREATE TABLE IF NOT EXISTS config (
        id TEXT PRIMARY KEY,
        data TEXT
    )`, (err) => {
        if (!err) {
            const INITIAL_DATA = {
                users: [
                    {
                        id: "admin_01",
                        username: "Administrateur",
                        role: "Administrateur",
                        password: "admin",
                        permissions: ["GestInvest Pro", "Supply Manager Pro"],
                        isBlocked: false
                    },
                    {
                        id: "user_01",
                        username: "Opérateur Logistique",
                        role: "Utilisateur",
                        password: "user",
                        permissions: ["Supply Manager Pro"],
                        isBlocked: false
                    }
                ]
            };
            db.run(`INSERT OR IGNORE INTO config (id, data) VALUES ('erp_session_data', ?)`, [JSON.stringify(INITIAL_DATA)]);
        }
    });
});

app.get('/api/users', (req, res) => {
    db.get(`SELECT data FROM config WHERE id = 'erp_session_data'`, [], (err, row) => {
        if (err || !row) {
            return res.status(500).json({ error: "Erreur de base de données" });
        }
        res.json(JSON.parse(row.data));
    });
});

app.post('/api/users', (req, res) => {
    const newData = JSON.stringify(req.body);
    db.run(`UPDATE config SET data = ? WHERE id = 'erp_session_data'`, [newData], (err) => {
        if (err) {
            return res.status(500).json({ error: "Erreur de sauvegarde" });
        }
        res.json({ success: true });
    });
});

app.listen(PORT, () => {
    console.log(`Serveur actif sur http://localhost:${PORT}`);
});