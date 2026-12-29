import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { useAuth } from "@/contexte/Authcontext";
import { getCommandes } from "@/db/database";

export default function Profil() {
  const { user, logout } = useAuth();
  const [nbCommandes, setNbCommandes] = useState(0);

  useFocusEffect(useCallback(() => {
    if (user) getCommandes(user.login).then((liste) => setNbCommandes(liste.length), () => {});
  }, [user]));

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contenu}>
      <View style={styles.carte}>
        <Text style={styles.titre} accessibilityRole="header">Mon profil</Text>
        <Text style={styles.label}>Connecté en tant que</Text>
        <Text style={styles.nom}>{user?.nom}</Text>
        <Text style={styles.label}>Identifiant : {user?.login}</Text>
        <Text style={styles.compteur}>Commandes passées : {nbCommandes}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={logout}
          style={({ pressed }) => [styles.bouton, styles.deconnexion, pressed && styles.pressed]}>
          <Text style={styles.texteBouton}>Se déconnecter</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F3F6FA" },
  contenu: { flexGrow: 1, padding: 24 },
  carte: { width: "100%", maxWidth: 600, alignSelf: "center", backgroundColor: "white", borderRadius: 12, padding: 20, gap: 16 },
  titre: { color: "#172B4D", fontSize: 26, fontWeight: "700" },
  label: { color: "#475569", fontSize: 16, lineHeight: 24 },
  nom: { color: "#172B4D", fontSize: 21, fontWeight: "600" },
  compteur: { color: "#1D4ED8", fontSize: 18, fontWeight: "700" },
  bouton: { minHeight: 48, justifyContent: "center", alignItems: "center", padding: 14, borderRadius: 8, backgroundColor: "#1D4ED8" },
  deconnexion: { backgroundColor: "#B91C1C" },
  texteBouton: { color: "white", fontSize: 16, fontWeight: "700", textAlign: "center" },
  pressed: { opacity: 0.75 },
});
