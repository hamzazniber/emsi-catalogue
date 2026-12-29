import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSelector } from "react-redux";

import { articles as articlesLocaux } from "@/data/articles";
import { useListe } from "@/hooks/useListe";
import { getArticles } from "@/services/articlesSupabase";
import PhotoProduit from "./PhotoProduit";

function Pas({ signe, label, disabled, onPress }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled}
      onPress={onPress} style={({ pressed }) => [styles.pas, (disabled || pressed) && styles.attenue]}>
      <Text style={styles.signe}>{signe}</Text>
    </Pressable>
  );
}

export default function FicheScan({ produit, confirmer, reprendre }) {
  const [nombre, setNombre] = useState(1);
  const [ajoute, setAjoute] = useState(false);
  const enCours = useSelector(state => state.panier.enregistrement);
  const deja = useSelector(state => state.panier.articles.find(a => a.id === produit.id)?.quantite ?? 0);
  const { liste } = useListe(getArticles, articlesLocaux);
  const article = liste.find(a => a.code === produit.id);
  const limite = 99999 - deja;
  const bloque = !ajoute && (enCours || nombre > limite);

  return (
    <SafeAreaView edges={["bottom", "left", "right"]} style={styles.page}>
      <ScrollView contentContainerStyle={styles.contenu}>
        <View style={styles.carte}>
          <PhotoProduit code={produit.id} nom={produit.nom} />
          <Text style={styles.code}>{produit.id}  ·  {article?.famille ?? "Catalogue EMSI"}</Text>
          <Text accessibilityRole="header" style={styles.titre}>{produit.nom}</Text>
          <Text style={styles.texte}>{article?.description}</Text>
          <Text style={styles.prix}>{produit.prix.toFixed(2)} MAD TTC / unité</Text>
          {produit.local && <Text style={styles.texte}>Prix du catalogue local</Text>}
        </View>
        {ajoute ? (
          <Text style={styles.succes} accessibilityLiveRegion="polite">
            {nombre} × {produit.nom} ajouté{nombre > 1 ? "s" : ""} au panier
          </Text>
        ) : (
          <View style={styles.ligne}>
            <View>
              <Text style={styles.label}>Quantité</Text>
              {deja > 0 && <Text style={styles.texte}>{deja} déjà au panier</Text>}
            </View>
            <View style={styles.compteur}>
              <Pas signe="−" label="Diminuer la quantité" disabled={nombre <= 1}
                onPress={() => setNombre(n => Math.max(1, n - 1))} />
              <Text style={styles.label} accessibilityLiveRegion="polite">{nombre}</Text>
              <Pas signe="+" label="Augmenter la quantité" disabled={nombre >= limite}
                onPress={() => setNombre(n => Math.min(limite, n + 1))} />
            </View>
          </View>
        )}
        <View style={styles.ligne}>
          <Text style={styles.texte}>Sous-total TTC</Text>
          <Text style={styles.prix}>{(produit.prix * nombre).toFixed(2)} MAD</Text>
        </View>
        {bloque && <Text style={styles.texte}>{enCours ? "Commande en cours…" : "Quantité maximale atteinte."}</Text>}
        <Pressable accessibilityRole="button" disabled={bloque}
          style={({ pressed }) => [styles.principal, (pressed || bloque) && styles.attenue]}
          onPress={() => {
            if (ajoute) router.navigate("/drawer/tabs/panier");
            else if (confirmer(nombre)) setAjoute(true);
          }}>
          <Text style={styles.bouton}>{ajoute ? "Voir le panier" : "Ajouter au panier"}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" style={styles.secondaire} onPress={reprendre}>
          <Text style={styles.lien}>Scanner un autre produit</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#F3F6FA" },
  contenu: { width: "100%", maxWidth: 520, alignSelf: "center", padding: 18, gap: 15 },
  carte: { backgroundColor: "white", borderRadius: 20, padding: 20, gap: 6 },
  code: { fontSize: 13, fontWeight: "600", color: "#117052" },
  titre: { fontSize: 24, fontWeight: "700", color: "#172B4D" },
  texte: { fontSize: 15, lineHeight: 22, color: "#475569" },
  prix: { fontSize: 18, fontWeight: "700", color: "#123C36" },
  ligne: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 },
  label: { fontSize: 17, fontWeight: "600", color: "#172B4D" },
  compteur: { flexDirection: "row", alignItems: "center", gap: 16 },
  pas: { width: 46, height: 46, alignItems: "center", justifyContent: "center", backgroundColor: "white", borderRadius: 13 },
  signe: { color: "#123C36", fontSize: 24, fontWeight: "600" },
  principal: { backgroundColor: "#123C36", padding: 16, borderRadius: 13 },
  bouton: { color: "white", textAlign: "center", fontWeight: "700", fontSize: 17 },
  secondaire: { paddingVertical: 12 },
  lien: { textAlign: "center", color: "#1D4ED8", fontWeight: "600", fontSize: 16 },
  succes: { padding: 14, color: "#14573D", backgroundColor: "#DCF5E8", borderRadius: 12, fontSize: 16 },
  attenue: { opacity: 0.45 },
});
