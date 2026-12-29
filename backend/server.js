const express = require("express");
const QRCode = require("qrcode");
const path = require("node:path");
const { ouvrirBase } = require("./db");
const { articles: catalogue, calculerTTC } = require("../src/data/articles.js");

function creerServeur(db) {
  const app = express();
  app.use(express.json({ limit: "2mb" }));
  app.use("/api", (req, res, next) => {
    const origin = req.get("Origin");
    if (origin && /^http:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+):808\d$/.test(origin)) {
      res.set("Access-Control-Allow-Origin", origin);
      res.set("Access-Control-Allow-Headers", "Content-Type");
      res.set("Access-Control-Allow-Methods", "GET, POST");
    }
    next();
  });

  app.get("/api/produits/:id", (req, res) => {
    const id = req.params.id;
    const code = /^\d{1,3}$/.test(id) ? "ART" + id.padStart(3, "0") : id;
    const produit = catalogue.find(p => p.code === code && p.actif);
    if (!produit) return res.status(404).json({ erreur: "Produit inconnu." });
    res.json({ id: produit.code, nom: produit.nom, prix: calculerTTC(produit) });
  });

  app.post("/api/commandes", (req, res) => {
    const { login, articles, latitude, longitude, ville, reference = null } = req.body ?? {};
    if (typeof login !== "string" || !login.trim() || login.length > 100 ||
        !Array.isArray(articles) || !articles.length ||
        (reference !== null && (typeof reference !== "string" || !reference || reference.length > 100))) {
      return res.status(400).json({ erreur: "Commande invalide." });
    }
    let photo = null;
    const image = req.body.image;
    if (image != null) {
      if (typeof image !== "string" || image.length > 1400000 || !image.startsWith("/9j/")) {
        return res.status(400).json({ erreur: "Photo JPEG invalide ou trop volumineuse." });
      }
      photo = Buffer.from(image, "base64");
      if (photo.length < 32 || photo.toString("base64") !== image || photo.readUInt16BE(photo.length - 2) !== 0xffd9) {
        return res.status(400).json({ erreur: "Photo JPEG invalide." });
      }
    }
    const contenu = [];
    let centimes = 0;
    for (const ligne of articles) {
      const produit = catalogue.find(p => p.code === ligne?.id);
      const quantite = ligne?.quantite;
      if (!produit || !Number.isSafeInteger(quantite) || quantite < 1 || quantite > 99999) {
        return res.status(400).json({ erreur: "Article ou quantité invalide." });
      }
      const prix = calculerTTC(produit);
      centimes += Math.round(prix * 100) * quantite;
      contenu.push({ id: produit.code, nom: produit.nom, prix, quantite });
    }
    const gps = Number.isFinite(latitude) && Math.abs(latitude) <= 90 &&
      Number.isFinite(longitude) && Math.abs(longitude) <= 180;
    const lieu = gps && typeof ville === "string" ? ville.trim().slice(0, 120) || null : null;
    const resultat = db.prepare(`INSERT INTO commandes
      (login, date, total, contenu, latitude, longitude, ville, reference, image)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(login, reference) DO NOTHING`)
      .run(login, new Date().toISOString(), centimes / 100, JSON.stringify(contenu),
        gps ? latitude : null, gps ? longitude : null, lieu, reference, photo);
    const commande = resultat.changes
      ? { id: resultat.lastInsertRowid, total: centimes / 100 }
      : db.prepare("SELECT id, total FROM commandes WHERE login = ? AND reference = ?").get(login, reference);
    res.status(resultat.changes ? 201 : 200).json(commande);
  });

  // Seul le PC du TP peut consulter les positions des clients.
  app.use((req, res, next) => {
    if (!["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(req.socket.remoteAddress) ||
        !["localhost", "127.0.0.1", "[::1]"].includes(req.hostname)) return res.sendStatus(403);
    res.set("Cache-Control", "no-store");
    next();
  });
  app.get("/", (req, res) => res.redirect("/carte"));
  app.get("/etiquettes", (req, res) => res.sendFile(path.join(__dirname, "etiquettes.html")));
  app.get("/etiquettes/produits", async (req, res) => {
    const produits = await Promise.all(catalogue.filter(p => p.actif).map(async p => ({
      code: p.code, nom: p.nom, prix: calculerTTC(p),
      qr: await QRCode.toDataURL("EMSI-PRODUIT:" + p.code, { width: 256, margin: 4 }),
    })));
    res.json(produits);
  });
  app.get("/carte", (req, res) => res.sendFile(path.join(__dirname, "carte.html")));
  app.use("/leaflet", express.static(path.dirname(require.resolve("leaflet"))));
  app.get("/carte/commandes", (req, res) => {
    res.json(db.prepare(`SELECT id, login, date, total, latitude, longitude, ville, image IS NOT NULL AS avecImage
      FROM commandes ORDER BY id DESC`).all());
  });
  app.get("/carte/commandes/:id/image", (req, res) => {
    const ligne = db.prepare("SELECT image FROM commandes WHERE id = ?").get(req.params.id);
    if (!ligne?.image) return res.sendStatus(404);
    res.set("X-Content-Type-Options", "nosniff").type("image/jpeg").send(Buffer.from(ligne.image));
  });
  return app;
}

if (require.main === module) {
  creerServeur(ouvrirBase()).listen(3000, () => console.log("Carte du TP sur http://localhost:3000/carte"));
}
module.exports = { creerServeur };
