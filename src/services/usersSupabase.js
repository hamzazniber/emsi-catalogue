// La table users n'est pas lisible : on appelle la fonction SQL verifier_connexion.
const URL_FONCTION = `${process.env.EXPO_PUBLIC_SUPABASE_URL}/rest/v1/rpc/verifier_connexion`;
const HEADERS = {
  apikey: process.env.EXPO_PUBLIC_SUPABASE_KEY,
  "Content-Type": "application/json",
};

export async function verifierConnexion(login, motDePasse) {
  const reponse = await fetch(URL_FONCTION, {
    method: "POST",
    headers: HEADERS,
    body: JSON.stringify({ p_login: login, p_mot_de_passe: motDePasse }),
  });
  if (!reponse.ok) throw new Error(`Connexion impossible (${reponse.status}).`);
  const lignes = await reponse.json();
  return lignes[0] ?? null; // { id, nom, login } ou null
}
