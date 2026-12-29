const assert = require("node:assert/strict");
const { once } = require("node:events");
const test = require("node:test");
const { ouvrirBase } = require("./db");
const { creerServeur } = require("./server");
const { articles, calculerTTC } = require("../src/data/articles.js");

test("Étiquettes et consultation des produits par code ou numéro", async (t) => {
  const db = ouvrirBase(":memory:");
  const serveur = creerServeur(db).listen(0, "127.0.0.1");
  t.after(() => { serveur.close(); db.close(); });
  await once(serveur, "listening");
  const url = "http://127.0.0.1:" + serveur.address().port;
  assert.equal((await fetch(url + "/etiquettes")).status, 200);
  const etiquettes = await (await fetch(url + "/etiquettes/produits")).json();
  const actifs = articles.filter(p => p.actif);
  assert.equal(etiquettes.length, actifs.length);
  for (const p of actifs) {
    const etiquette = etiquettes.find(e => e.code === p.code);
    assert.match(etiquette.qr, /^data:image\/png;base64,/);
    assert.equal(etiquette.prix, calculerTTC(p));
    const produit = await (await fetch(url + "/api/produits/" + p.code)).json();
    assert.deepEqual(produit, { id: p.code, nom: p.nom, prix: calculerTTC(p) });
  }
  assert.equal((await (await fetch(url + "/api/produits/3")).json()).id, "ART003");
  assert.equal((await fetch(url + "/api/produits/ART999")).status, 404);
});

test("Commandes GPS, refus de permission et carte locale", async (t) => {
  const db = ouvrirBase(":memory:");
  const serveur = creerServeur(db).listen(0, "127.0.0.1");
  t.after(() => { serveur.close(); db.close(); });
  await once(serveur, "listening");
  const url = "http://127.0.0.1:" + serveur.address().port;
  const envoyer = donnees => fetch(url + "/api/commandes", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ login: "test", articles: [{ id: "ART001", quantite: 1 }], ...donnees }),
  });
  const gps = { latitude: 33.57, longitude: -7.59, ville: "Casablanca", reference: "essai" };
  const premiere = await envoyer(gps);
  assert.equal(premiere.status, 201);
  assert.deepEqual(await premiere.json(), { id: 1, total: 7800 });
  assert.equal((await envoyer(gps)).status, 200);
  assert.equal((await envoyer({})).status, 201);
  assert.equal((await envoyer({ latitude: 0, longitude: 0 })).status, 201);
  assert.equal((await envoyer({ articles: [] })).status, 400);
  const lignes = await (await fetch(url + "/carte/commandes")).json();
  assert.equal(lignes.length, 3);
  assert.equal(lignes[0].latitude, 0);
  assert.equal(lignes[0].ville, null);
  assert.equal(lignes[1].longitude, null);
  assert.equal(lignes[2].ville, gps.ville);
  assert.equal(lignes[2].longitude, gps.longitude);
  assert.equal(lignes[2].avecImage, 0);
  assert.equal((await fetch(url + "/carte/commandes/1/image")).status, 404);
  assert.equal((await envoyer({ image: "photo invalide" })).status, 400);
  for (const chemin of ["/carte", "/leaflet/leaflet.js", "/leaflet/leaflet.css", "/leaflet/images/marker-icon.png"]) {
    assert.equal((await fetch(url + chemin)).status, 200);
  }
});
