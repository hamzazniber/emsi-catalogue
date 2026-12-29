const { DatabaseSync } = require("node:sqlite");
const path = require("node:path");

function ouvrirBase(fichier = path.join(__dirname, "commandes.db")) {
  const db = new DatabaseSync(fichier);
  db.exec(`CREATE TABLE IF NOT EXISTS commandes (
    id INTEGER PRIMARY KEY AUTOINCREMENT, login TEXT NOT NULL,
    date TEXT NOT NULL, total REAL NOT NULL
  )`);
  const colonnes = db.prepare("PRAGMA table_info(commandes)").all().map(c => c.name);
  const ajouts = { latitude: "REAL", longitude: "REAL", ville: "TEXT", contenu: "TEXT", reference: "TEXT", image: "BLOB" };
  for (const [nom, type] of Object.entries(ajouts)) {
    if (!colonnes.includes(nom)) db.exec(`ALTER TABLE commandes ADD COLUMN ${nom} ${type}`);
  }
  db.exec("CREATE UNIQUE INDEX IF NOT EXISTS par_reference ON commandes(login, reference)");
  return db;
}

module.exports = { ouvrirBase };
