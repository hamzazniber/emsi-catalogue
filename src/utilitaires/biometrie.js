import Constants, { ExecutionEnvironment } from "expo-constants";
import * as LocalAuthentication from "expo-local-authentication";
import { Platform } from "react-native";

// Renvoie le nom de la méthode proposée par CE téléphone, ou null si rien n'est configuré.
export async function methodeAuthentification() {
  if (Platform.OS === "web") return null; // pas de biométrie dans le navigateur

  const { SecurityLevel, AuthenticationType } = LocalAuthentication;
  const niveau = await LocalAuthentication.getEnrolledLevelAsync();
  if (niveau === SecurityLevel.NONE) return null;
  if (niveau === SecurityLevel.SECRET) return "code du téléphone";

  const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
  const empreinte = types.includes(AuthenticationType.FINGERPRINT);
  const visage = types.includes(AuthenticationType.FACIAL_RECOGNITION);

  if (Platform.OS === "ios") {
    if (visage) {
      // Expo Go ne permet pas Face ID : l'iPhone demande le code.
      const expoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
      return expoGo ? "code du téléphone" : "Face ID";
    }
    return empreinte ? "empreinte digitale" : "code du téléphone";
  }

  // Android n'indique pas lequel est enregistré quand le téléphone a les deux capteurs.
  if (empreinte && visage) return "empreinte ou visage";
  if (empreinte) return "empreinte digitale";
  if (visage) return "reconnaissance du visage";
  return "empreinte, visage ou code";
}

// Renvoie true si l'utilisateur confirme qu'il est le propriétaire du téléphone.
export async function confirmerIdentite() {
  const methode = await methodeAuthentification();
  if (!methode) return true; // rien de configuré : on laisse passer (TP)

  const resultat = await LocalAuthentication.authenticateAsync({
    promptMessage: `Confirmer la commande (${methode})`,
    cancelLabel: "Annuler",
  });
  return resultat.success;
}
