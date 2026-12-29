const URL_TABLE = `${process.env.EXPO_PUBLIC_SUPABASE_URL}/rest/v1/articles`;
const HEADERS = { apikey: process.env.EXPO_PUBLIC_SUPABASE_KEY };

async function lire(url) {
  const reponse = await fetch(url, { headers: HEADERS });
  if (!reponse.ok) throw new Error(`Lecture des articles impossible (${reponse.status}).`);
  return reponse.json();
}

export function getArticles() {
  return lire(`${URL_TABLE}?select=*&order=code`);
}

export async function getArticle(code) {
  const lignes = await lire(`${URL_TABLE}?select=*&code=eq.${encodeURIComponent(code)}`);
  return lignes[0] ?? null;
}
