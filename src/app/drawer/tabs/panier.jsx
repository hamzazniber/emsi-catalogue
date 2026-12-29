import { confirmerIdentite, methodeAuthentification } from "@/utilitaires/biometrie";
import { lirePosition } from "@/utilitaires/position";
import { envoyerCommande } from "@/utilitaires/commandes";
import { ajouterCommande } from "@/services/commandesSupabase";
import { avecDelai } from "@/utilitaires/delai";
import { useSecousse } from "@/utilitaires/secousse";
import { choisirPhoto } from "@/utilitaires/photo";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Alert, FlatList, Image, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useDispatch, useSelector, useStore } from "react-redux";

import { useAuth } from "@/contexte/Authcontext";
import { sauvegarderCommande } from "@/db/database";
import {
  ajouter, commencerEnregistrement, diminuer, retirer, terminerEnregistrement, vider,
} from "@/redux/panierSlice";

export default function Panier() {
  const articles = useSelector((state) => state.panier.articles);
  const enCours = useSelector((state) => state.panier.enregistrement);
  const { user } = useAuth();
  const dispatch = useDispatch();
  const store = useStore();
  const panierActif = useRef(false);
  const tentative = useRef(null);
  const [message, setMessage] = useState("");
  const [image, setImage] = useState(null);
  const [selection, setSelection] = useState(false);
  const [methode, setMethode] = useState(null);
  const [demandeVider, setDemandeVider] = useState(false);
  const demander = useCallback(() => setDemandeVider(true), []);
  useSecousse(demander);
  const total = articles.reduce((somme, article) => somme + article.prix * article.quantite, 0);

  useEffect(() => store.subscribe(() => {
    if (!store.getState().panier.articles.length) {
      setImage(null);
      setDemandeVider(false);
      tentative.current = null;
    }
  }), [store]);

  useFocusEffect(useCallback(() => {
    panierActif.current = true;
    setMessage("");
    // Relu à chaque affichage : les réglages du téléphone peuvent avoir changé.
    methodeAuthentification().then(setMethode, () => setMethode(null));
    return () => { panierActif.current = false; };
  }, []));

  async function joindrePhoto(camera) {
    if (enCours || selection) return;
    setSelection(true);
    setMessage("");
    try {
      const photo = await choisirPhoto(camera);
      if (photo && store.getState().panier.articles.length) setImage(photo);
    } catch (erreur) {
      setMessage(erreur.message || "Impossible de charger la photo.");
    } finally {
      setSelection(false);
    }
  }

  async function commander() {
    if (selection || store.getState().panier.enregistrement || !user) return;
    if (articles.length === 0) {
      if (Platform.OS === "web") setMessage("Ajoutez au moins un article avant d’enregistrer.");
      else Alert.alert("Panier vide", "Ajoutez au moins un article avant d’enregistrer.");
      return;
    }

    dispatch(commencerEnregistrement());
    setMessage("");
    let id;
    try {
      if (!(await confirmerIdentite())) {
        setMessage("Commande annulée");
        return;
      }
      if (tentative.current?.articles !== articles || tentative.current.login !== user.login || tentative.current.image !== image) {
        tentative.current = {
          articles, login: user.login, image,
          reference: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          position: await lirePosition(),
        };
      }
      const { position, reference } = tentative.current;
      const commande = await envoyerCommande(user.login, articles, position, reference, image);
      tentative.current = null;
      dispatch(vider());
      // Copie dans Supabase : un échec ne bloque pas la commande.
      const totalPanier = articles.reduce((somme, a) => somme + a.prix * a.quantite, 0);
      try {
        await avecDelai(ajouterCommande({
          login: user.login, total: Number(totalPanier.toFixed(2)), contenu: articles,
          position, reference, image,
        }), 8000);
      } catch {
        Alert.alert("Supabase", "Commande enregistrée sur le serveur, mais pas dans Supabase.");
      }
      try {
        id = await sauvegarderCommande(articles, commande.total, user.login, position, commande.id, image);
      } catch {
        setMessage(`Commande n°${commande.id} enregistrée sur le serveur, mais copie locale indisponible.`);
        return;
      }
    } catch (erreur) {
      setMessage(erreur.message);
      return;
    } finally {
      dispatch(terminerEnregistrement());
    }
    if (panierActif.current) {
      router.navigate({ pathname: "/drawer/commandes", params: { enregistree: String(id) } });
    }
  }

  const boutonEnregistrer = (
    <Pressable
      accessibilityRole="button"
      disabled={enCours || selection}
      onPress={commander}
      style={({ pressed }) => [styles.bouton, (pressed || enCours) && styles.pressed]}>
      <Text style={styles.texteBouton}>
        {enCours ? "Enregistrement…" : "Enregistrer la commande"}
      </Text>
    </Pressable>
  );

  if (articles.length === 0) {
    return (
      <View style={styles.vide}>
        <Text style={styles.titre} accessibilityRole="header">Votre panier est vide</Text>
        {message !== "" ? (
          <Text style={styles.erreur} accessibilityRole="alert">{message}</Text>
        ) : null}
        {boutonEnregistrer}
        <Pressable
          accessibilityRole="button"
          onPress={() => router.navigate("/drawer/tabs")}
          style={({ pressed }) => [styles.bouton, pressed && styles.pressed]}>
          <Text style={styles.texteBouton}>Voir les articles</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
    {demandeVider && (
      <View style={styles.bandeau} accessibilityRole="alert">
        <Text style={styles.nom}>Vous avez secoué le téléphone. Vider le panier ?</Text>
        <View style={styles.actions}>
          <Pressable accessibilityRole="button" disabled={enCours}
            onPress={() => { setMessage(""); setDemandeVider(false); dispatch(vider()); }}
            style={styles.supprimer}>
            <Text style={styles.texteSupprimer}>Oui, vider</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => setDemandeVider(false)} style={styles.supprimer}>
            <Text style={styles.nom}>Non</Text>
          </Pressable>
        </View>
      </View>
    )}
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.content}
      data={articles}
      keyExtractor={(item) => String(item.id)}
      ListHeaderComponent={<Text style={styles.titre} accessibilityRole="header">Mon panier</Text>}
      renderItem={({ item }) => (
        <View style={styles.ligne}>
          <Text style={styles.nom}>{item.nom}</Text>
          <Text style={styles.prix}>
            {item.prix.toFixed(2)} MAD TTC × {item.quantite} = {(item.prix * item.quantite).toFixed(2)} MAD
          </Text>
          <View style={styles.actions}>
            <View style={styles.quantites}>
              <Pressable
                accessibilityRole="button"
                disabled={enCours}
                accessibilityLabel={`Diminuer la quantité de ${item.nom}`}
                onPress={() => { setMessage(""); dispatch(diminuer(item.id)); }}
                style={({ pressed }) => [styles.petitBouton, pressed && styles.pressed]}>
                <Text style={styles.texteBouton}>−</Text>
              </Pressable>
              <Text style={styles.quantite} accessibilityLabel={`Quantité de ${item.nom} : ${item.quantite}`}>
                {item.quantite}
              </Text>
              <Pressable
                accessibilityRole="button"
                disabled={enCours}
                accessibilityLabel={`Augmenter la quantité de ${item.nom}`}
                onPress={() => { setMessage(""); dispatch(ajouter(item)); }}
                style={({ pressed }) => [styles.petitBouton, pressed && styles.pressed]}>
                <Text style={styles.texteBouton}>+</Text>
              </Pressable>
            </View>
            <Pressable
              accessibilityRole="button"
              disabled={enCours}
              accessibilityLabel={`Supprimer ${item.nom} du panier`}
              onPress={() => { setMessage(""); dispatch(retirer(item.id)); }}
              style={({ pressed }) => [styles.supprimer, pressed && styles.pressed]}>
              <Text style={styles.texteSupprimer}>Supprimer</Text>
            </Pressable>
          </View>
        </View>
      )}
      ListFooterComponent={(
        <View style={styles.footer}>
          <Text style={styles.total}>Total TTC : {total.toFixed(2)} MAD</Text>
          <View style={styles.ligne}>
            <Text style={styles.nom}>Ajouter une photo (facultatif)</Text>
            <Text style={styles.prix}>La photo sera jointe à la commande et envoyée au serveur du TP.</Text>
            {image && (
              <Image source={{ uri: "data:image/jpeg;base64," + image }} resizeMode="contain"
                accessibilityLabel="Aperçu de la pièce jointe" style={styles.photo} />
            )}
            <View style={styles.actions}>
              {Platform.OS !== "web" && (
                <Pressable accessibilityRole="button" disabled={selection || enCours}
                  onPress={() => joindrePhoto(true)} style={styles.petitBouton}>
                  <Text style={styles.texteBouton}>Prendre une photo</Text>
                </Pressable>
              )}
              <Pressable accessibilityRole="button" disabled={selection || enCours}
                onPress={() => joindrePhoto(false)} style={styles.petitBouton}>
                <Text style={styles.texteBouton}>Galerie</Text>
              </Pressable>
            </View>
            {selection && <Text style={styles.prix}>Préparation de la photo…</Text>}
            {image && (
              <Pressable accessibilityRole="button" disabled={selection || enCours}
                onPress={() => { setImage(null); setMessage(""); }} style={styles.supprimer}>
                <Text style={styles.texteSupprimer}>Retirer la photo</Text>
              </Pressable>
            )}
          </View>
          <Text style={styles.prix}>
            Avec votre autorisation, votre position et votre ville seront envoyées au serveur du TP et conservées sur cet appareil avec la commande.
          </Text>
          {message ? <Text style={styles.erreur} accessibilityRole="alert">{message}</Text> : null}
          {methode ? <Text style={styles.prix}>Confirmation demandée : {methode}</Text> : null}
          {boutonEnregistrer}
          <Pressable
            accessibilityRole="button"
            disabled={enCours}
            onPress={() => { setMessage(""); dispatch(vider()); }}
            style={({ pressed }) => [styles.bouton, styles.boutonVider, pressed && styles.pressed]}>
            <Text style={styles.texteBouton}>Vider le panier</Text>
          </Pressable>
        </View>
      )}
    />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F3F6FA" },
  content: { padding: 16, gap: 12 },
  bandeau: { margin: 16, marginBottom: 0, padding: 16, borderRadius: 12, gap: 12, backgroundColor: "#FEF3C7" },
  vide: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24, gap: 20, backgroundColor: "#F3F6FA" },
  titre: { fontSize: 24, fontWeight: "700", color: "#172B4D" },
  erreur: { color: "#B91C1C", textAlign: "center", fontSize: 16, lineHeight: 24 },
  ligne: { backgroundColor: "white", padding: 16, borderRadius: 12, gap: 12 },
  nom: { fontSize: 17, fontWeight: "700", color: "#172B4D" },
  prix: { fontSize: 15, lineHeight: 22, color: "#475569" },
  actions: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12 },
  quantites: { flexDirection: "row", alignItems: "center", gap: 12 },
  petitBouton: { minWidth: 44, minHeight: 44, borderRadius: 8, backgroundColor: "#1D4ED8", alignItems: "center", justifyContent: "center" },
  quantite: { minWidth: 24, textAlign: "center", fontSize: 18, fontWeight: "700", color: "#172B4D" },
  supprimer: { minHeight: 44, justifyContent: "center", paddingHorizontal: 8 },
  texteSupprimer: { color: "#B91C1C", fontWeight: "600" },
  footer: { gap: 12, paddingVertical: 12 },
  photo: { width: "100%", height: 200, borderRadius: 8, backgroundColor: "#F3F6FA" },
  total: { fontSize: 22, fontWeight: "700", color: "#172B4D", textAlign: "right" },
  bouton: { minHeight: 48, backgroundColor: "#1D4ED8", borderRadius: 8, padding: 14, justifyContent: "center", alignItems: "center" },
  boutonVider: { backgroundColor: "#B91C1C" },
  texteBouton: { color: "white", fontWeight: "700", fontSize: 16 },
  pressed: { opacity: 0.75 },
});
