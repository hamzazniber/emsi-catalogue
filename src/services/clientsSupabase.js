const URL_TABLE = `${process.env.EXPO_PUBLIC_SUPABASE_URL}/rest/v1/clients`;
const HEADERS = { apikey: process.env.EXPO_PUBLIC_SUPABASE_KEY };

async function lire(url) {
  const reponse = await fetch(url, { headers: HEADERS });
  if (!reponse.ok) throw new Error(`Lecture des clients impossible (${reponse.status}).`);
  return reponse.json();
}

export function getClients() {
  return lire(`${URL_TABLE}?select=*&order=id`);
}

export async function getClient(id) {
  const lignes = await lire(`${URL_TABLE}?select=*&id=eq.${encodeURIComponent(id)}`);
  return lignes[0] ?? null;
}
