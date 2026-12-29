import { router } from "expo-router";
import { useState } from "react";
import { Button, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { articles as articlesLocaux, calculerTTC } from "@/data/articles";
import { useListe } from "@/hooks/useListe";
import { getArticles } from "@/services/articlesSupabase";
import { useDispatch, useSelector } from "react-redux";
import { ajouter } from "@/redux/panierSlice";

export default function Accueil() {
  const dispatch = useDispatch();
  const enregistrement = useSelector((state) => state.panier.enregistrement);
  const [message, setMessage] = useState("");
  const { liste: articles, source } = useListe(getArticles, articlesLocaux);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contenu}>
      <Text style={styles.titre}>Catalogue EMSI</Text>
      <Text style={{ marginBottom: 12, color: "#475569" }}>{source}</Text>
      <Pressable
        accessibilityRole="button"
        disabled={enregistrement}
        onPress={() => router.push("/scanner")}
        style={({ pressed }) => [styles.scanner, (pressed || enregistrement) && { opacity: 0.6 }]}>
        <Text style={styles.texteScanner}>Scanner un QR code</Text>
      </Pressable>
      {message ? (
        <Text style={styles.message} accessibilityLiveRegion="polite">{message}</Text>
      ) : null}

      {articles.filter((article) => article.actif !== false).map((article) => (
        <View key={article.code} style={styles.carte}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Voir les détails de ${article.nom}`}
            onPress={() => router.push({ pathname: "/details", params: { code: article.code } })}
            style={styles.details}>
            <Text style={styles.nom}>{article.nom}</Text>
            <Text>{article.famille} — {article.gamme}</Text>
            <Text>Stock : {article.stock}</Text>
            <Text style={styles.prix}>Prix TTC : {calculerTTC(article).toFixed(2)} MAD</Text>
          </Pressable>
          <Button
            title="Ajouter au panier"
            disabled={enregistrement}
            accessibilityLabel={`Ajouter ${article.nom} au panier`}
            color="#1D4ED8"
            onPress={() => {
              dispatch(ajouter({ id: article.code, nom: article.nom, prix: calculerTTC(article) }));
              setMessage(`${article.nom} ajouté au panier.`);
            }}
          />
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F3F6FA" },
  contenu: { padding: 15 },
  scanner: { padding: 14, backgroundColor: "#123C36", borderRadius: 10, marginBottom: 16 },
  texteScanner: { color: "white", fontWeight: "700", fontSize: 16, textAlign: "center" },
  titre: { fontSize: 25, fontWeight: "bold", marginBottom: 20 },
  message: { color: "#166534", marginBottom: 15, lineHeight: 22 },
  carte: { backgroundColor: "white", padding: 15, marginBottom: 12, borderRadius: 10 },
  details: { gap: 6, paddingBottom: 15 },
  nom: { fontSize: 18, fontWeight: "bold" },
  prix: { color: "#1D4ED8", fontSize: 16, fontWeight: "600" },
});
