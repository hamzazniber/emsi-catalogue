import { FlatList, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Link, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useRef, useState } from "react";

import { useAuth } from "@/contexte/Authcontext";
import { getCommandes, getPhoto, supprimerCommande, viderHistorique } from "@/db/database";

function PhotoCommande({ id, login }) {
  const [image, setImage] = useState(null);
  const [erreur, setErreur] = useState(false);
  async function afficher() {
    if (image) return setImage(null);
    try {
      const photo = await getPhoto(id, login);
      setImage(photo);
      setErreur(!photo);
    } catch {
      setErreur(true);
    }
  }
  return (
    <View>
      <Pressable accessibilityRole="button" onPress={afficher} accessibilityState={{ expanded: !!image }}>
        <Text style={styles.lien}>{image ? "Masquer la photo" : "Voir la photo"}</Text>
      </Pressable>
      {erreur && <Text style={styles.texteSupprimer}>Photo indisponible.</Text>}
      {image && <Image source={{ uri: "data:image/jpeg;base64," + image }} resizeMode="contain"
        accessibilityLabel="Photo jointe à la commande" style={{ width: "100%", height: 260 }} />}
    </View>
  );
}

function PositionCommande({ commande }) {
  const { latitude, longitude, ville } = commande;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) ||
      Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
    return <Text style={styles.prix}>Position non enregistrée</Text>;
  }

  const query = encodeURIComponent(`${latitude},${longitude}`);
  return (
    <View>
      {ville ? <Text style={styles.nom}>{ville}</Text> : null}
      <Text selectable style={styles.prix}>
        {`Latitude : ${latitude.toFixed(6)} · Longitude : ${longitude.toFixed(6)}`}
      </Text>
      <Link
        href={`https://www.google.com/maps/search/?api=1&query=${query}`}
        accessibilityLabel={`Voir la commande n°${commande.serveur_id ?? commande.id} sur Google Maps`}
        style={styles.carteLien}>
        Voir sur Google Maps
      </Link>
    </View>
  );
}

export default function Commandes() {
  const { user } = useAuth();
  const login = user?.login;
  const { enregistree } = useLocalSearchParams();
  const [historique, setHistorique] = useState(null);
  const [erreur, setErreur] = useState("");
  const [revision, setRevision] = useState(0);
  const [suppression, setSuppression] = useState(false);
  const suppressionEnCours = useRef(false);

  useFocusEffect(useCallback(() => {
    if (!login) return;
    let actif = true;
    getCommandes(login).then(
      (commandes) => {
        if (actif) {
          setHistorique({ login, revision, commandes });
          setErreur("");
        }
      },
      () => {
        if (actif) setErreur("Impossible de charger les commandes.");
      }
    );
    return () => { actif = false; };
  }, [login, revision]));

  async function supprimer(id) {
    if (!login || suppressionEnCours.current) return;
    suppressionEnCours.current = true;
    setSuppression(true);
    setErreur("");
    try {
      if (id === undefined) await viderHistorique(login);
      else await supprimerCommande(id, login);
      setHistorique(null);
      setRevision((valeur) => valeur + 1);
    } catch {
      setErreur("Impossible de supprimer les commandes. Réessayez.");
    } finally {
      suppressionEnCours.current = false;
      setSuppression(false);
    }
  }

  const mesCommandes = historique?.login === login && historique?.revision === revision
    ? historique.commandes
    : null;
  const confirmation = mesCommandes?.find((commande) => String(commande.id) === enregistree);
  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.contenu}
      data={mesCommandes ?? []}
      keyExtractor={(commande) => String(commande.id)}
      ListHeaderComponent={
        <View style={styles.entete}>
          <Text style={styles.titre} accessibilityRole="header">Commandes sauvegardées</Text>
          {confirmation ? (
            <Text style={styles.succes} accessibilityLiveRegion="polite">
              Commande n°{confirmation.serveur_id ?? confirmation.id} enregistrée{confirmation.ville ? ` à ${confirmation.ville}` : ""}.
            </Text>
          ) : null}
          {erreur ? (
            <>
              <Text style={styles.texteSupprimer} accessibilityRole="alert">{erreur}</Text>
              <Pressable accessibilityRole="button" onPress={() => {
                setErreur("");
                setRevision((valeur) => valeur + 1);
              }}>
                <Text style={styles.lien}>Recharger les commandes</Text>
              </Pressable>
            </>
          ) : null}
        </View>
      }
      ListEmptyComponent={erreur ? null : (
        <Text style={styles.aide}>
          {mesCommandes ? "Aucune commande sauvegardée" : "Chargement des commandes…"}
        </Text>
      )}
      renderItem={({ item }) => (
        <View style={styles.carte}>
          <Text style={styles.date}>Commande {item.serveur_id == null ? "locale " : ""}n°{item.serveur_id ?? item.id} · {new Date(item.date).toLocaleString("fr-FR")}</Text>
          <PositionCommande commande={item} />
          {item.avecImage ? <PhotoCommande id={item.id} login={login} /> : null}
          {item.contenu.map((article) => (
            <View key={article.id} style={styles.article}>
              <Text style={styles.nom}>{article.nom} × {article.quantite}</Text>
              <Text style={styles.prix}>
                {article.prix.toFixed(2)} MAD TTC / unité · {(article.prix * article.quantite).toFixed(2)} MAD
              </Text>
            </View>
          ))}
          <Text style={styles.total}>Total TTC : {item.total.toFixed(2)} MAD</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Retirer la commande n°${item.serveur_id ?? item.id} de cet appareil`}
            disabled={suppression}
            onPress={() => supprimer(item.id)}
            style={({ pressed }) => [styles.supprimer, pressed && styles.pressed]}>
            <Text style={styles.texteSupprimer}>Retirer de cet appareil</Text>
          </Pressable>
        </View>
      )}
      ListFooterComponent={mesCommandes?.length ? (
        <Pressable
          accessibilityRole="button"
          disabled={suppression}
          onPress={() => supprimer()}
          style={({ pressed }) => [styles.boutonVider, pressed && styles.pressed]}>
          <Text style={styles.texteBouton}>Vider mon historique local</Text>
        </Pressable>
      ) : null}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F3F6FA" },
  contenu: { width: "100%", maxWidth: 800, alignSelf: "center", padding: 16, gap: 16 },
  entete: { gap: 12 },
  succes: { color: "#15803D", fontSize: 16 },
  lien: { color: "#1D4ED8", fontWeight: "600", paddingVertical: 10 },
  carteLien: { color: "#1D4ED8", fontWeight: "600", lineHeight: 22, paddingVertical: 12, textDecorationLine: "underline" },
  titre: { color: "#172B4D", fontSize: 24, fontWeight: "700" },
  aide: { color: "#475569", fontSize: 16, lineHeight: 24, textAlign: "center" },
  carte: { backgroundColor: "white", padding: 16, borderRadius: 12, gap: 12 },
  date: { color: "#172B4D", fontSize: 17, fontWeight: "700" },
  article: { gap: 4 },
  nom: { color: "#172B4D", fontSize: 16 },
  prix: { color: "#475569", fontSize: 14, lineHeight: 22 },
  total: { color: "#1D4ED8", fontSize: 19, fontWeight: "700" },
  supprimer: { minHeight: 44, justifyContent: "center", paddingVertical: 10 },
  texteSupprimer: { color: "#B91C1C", fontSize: 15, fontWeight: "600" },
  boutonVider: { minHeight: 48, justifyContent: "center", alignItems: "center", padding: 14, borderRadius: 8, backgroundColor: "#B91C1C" },
  texteBouton: { color: "white", fontSize: 16, fontWeight: "700", textAlign: "center" },
  pressed: { opacity: 0.75 },
});
