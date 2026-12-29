import { articles, calculerTTC } from "../data/articles";
import { getArticle } from "../services/articlesSupabase";
import { avecDelai } from "./delai";

export async function lireProduit(data) {
  const code = typeof data === "string" && /^EMSI-PRODUIT:((?:ART)?\d{1,3})$/.exec(data)?.[1];
  if (!code) throw new Error("Ce QR code n’est pas un produit EMSI.");
  const id = code.startsWith("ART") ? code : "ART" + code.padStart(3, "0");

  let article;
  let local = false;
  try {
    article = await avecDelai(getArticle(id), 3500);
  } catch {
    article = articles.find((p) => p.code === id);
    local = true;
  }
  if (!article || article.actif === false) throw new Error("Produit inconnu dans le catalogue.");
  return { id, nom: article.nom, prix: calculerTTC(article), local };
}
