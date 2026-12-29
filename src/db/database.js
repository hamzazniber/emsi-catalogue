import { openDatabaseAsync } from "expo-sqlite";

/** @type {Promise<import("expo-sqlite").SQLiteDatabase> | undefined} */
let initialisation;

export function initDB() {
  initialisation ??= (async () => {
    const db = await openDatabaseAsync("commandes.db");
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS commandes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT NOT NULL,
        total REAL NOT NULL,
        contenu TEXT NOT NULL,
        login TEXT NOT NULL DEFAULT '',
        latitude REAL,
        longitude REAL,
        ville TEXT,
        serveur_id INTEGER,
        image TEXT
      );
    `);
    // Conserver les commandes créées avant l'ajout de la localisation.
    const colonnes = await db.getAllAsync("PRAGMA table_info(commandes)");
    const ajouts = { latitude: "REAL", longitude: "REAL", ville: "TEXT", serveur_id: "INTEGER", image: "TEXT" };
    for (const [nom, type] of Object.entries(ajouts)) {
      if (!colonnes.some((colonne) => colonne.name === nom)) {
        await db.execAsync(`ALTER TABLE commandes ADD COLUMN ${nom} ${type}`);
      }
    }
    return db;
  })().catch((erreur) => {
    initialisation = undefined;
    throw erreur;
  });
  return initialisation;
}

/**
 * @param {import("../redux/panierSlice").ArticlePanier[]} items
 * @param {number} total
 * @param {string} login
 * @param {{latitude: number, longitude: number, ville: string | null} | null} position
 * @param {number | null} serveurId
 * @param {string | null} image
 */
export async function sauvegarderCommande(items, total, login = "", position = null, serveurId = null, image = null) {
  const db = await initDB();
  const { lastInsertRowId } = await db.runAsync(
    "INSERT INTO commandes (date, total, contenu, login, latitude, longitude, ville, serveur_id, image) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    new Date().toISOString(), total, JSON.stringify(items), login,
    position?.latitude ?? null, position?.longitude ?? null, position?.ville ?? null, serveurId, image
  );
  return lastInsertRowId;
}

/** @param {string} [login] */
export async function getCommandes(login) {
  const db = await initDB();
  const lignes = await db.getAllAsync(
    "SELECT id, date, total, contenu, latitude, longitude, ville, serveur_id, image IS NOT NULL AS avecImage FROM commandes WHERE (? IS NULL OR login = ?) ORDER BY id DESC",
    login ?? null, login ?? null
  );
  return lignes.map((ligne) => ({ ...ligne, contenu: JSON.parse(ligne.contenu) }));
}

/** @param {number} id @param {string} login */
export async function getPhoto(id, login) {
  const db = await initDB();
  const ligne = await db.getFirstAsync("SELECT image FROM commandes WHERE id = ? AND login = ?", id, login);
  return ligne?.image ?? null;
}

/** @param {number} id @param {string} [login] */
export async function supprimerCommande(id, login) {
  const db = await initDB();
  await db.runAsync(
    "DELETE FROM commandes WHERE id = ? AND (? IS NULL OR login = ?)",
    id, login ?? null, login ?? null
  );
}

/** @param {string} login */
export async function viderHistorique(login) {
  const db = await initDB();
  await db.runAsync("DELETE FROM commandes WHERE login = ?", login);
}
