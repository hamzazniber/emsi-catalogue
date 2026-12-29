const URL_TABLE = `${process.env.EXPO_PUBLIC_SUPABASE_URL}/rest/v1/commandes`;
const HEADERS = {
  apikey: process.env.EXPO_PUBLIC_SUPABASE_KEY,
  "Content-Type": "application/json",
  Prefer: "return=minimal", // l'application n'a pas le droit de relire la table
};

export async function ajouterCommande({ login, total, contenu, position = null, reference, image = null }) {
  const reponse = await fetch(URL_TABLE, {
    method: "POST",
    headers: HEADERS,
    body: JSON.stringify({
      login,
      total,
      contenu,
      latitude: position?.latitude ?? null,
      longitude: position?.longitude ?? null,
      ville: position?.ville ?? null,
      reference,
      image,
    }),
  });
  // 409 avec le code 23505 : cette référence est déjà enregistrée.
  if (reponse.ok) return;
  const erreur = await reponse.json().catch(() => null);
  if (erreur?.code !== "23505") throw new Error(`Commande non enregistrée (${reponse.status}).`);
}
