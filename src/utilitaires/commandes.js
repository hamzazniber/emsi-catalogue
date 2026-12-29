import Constants from "expo-constants";
import { Platform } from "react-native";

export function adresseServeur() {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;
  const hote = Platform.OS === "web" ? window.location.hostname : Constants.expoConfig?.hostUri?.split(":")[0];
  if (!hote || hote.endsWith(".exp.direct")) {
    throw new Error("Configurez EXPO_PUBLIC_API_URL avec l’adresse du PC dans .env.local.");
  }
  return `http://${hote}:3000`;
}

export async function envoyerCommande(login, articles, position, reference, image = null) {
  const url = adresseServeur();
  const controle = new AbortController();
  const minuterie = setTimeout(() => controle.abort(), 12000);
  try {
    const reponse = await fetch(`${url}/api/commandes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ login, articles, ...position, reference, image }),
      signal: controle.signal,
    });
    const commande = await reponse.json();
    if (!reponse.ok || !Number.isInteger(commande.id)) throw new Error();
    return commande;
  } catch {
    throw new Error("Envoi impossible. Vérifiez le serveur et le Wi-Fi. Votre panier est conservé.");
  } finally {
    clearTimeout(minuterie);
  }
}
