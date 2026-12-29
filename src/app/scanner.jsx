import { CameraView, useCameraPermissions } from "expo-camera";
import * as Haptics from "expo-haptics";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { AppState, Linking, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useStore } from "react-redux";

import FicheScan from "@/components/FicheScan";
import { ajouter } from "@/redux/panierSlice";
import { lireProduit } from "@/utilitaires/scanner";

function Bouton({ titre, action }) {
  return (
    <Pressable accessibilityRole="button" onPress={action}
      style={({ pressed }) => [styles.bouton, pressed && { opacity: 0.7 }]}>
      <Text style={styles.libelle}>{titre}</Text>
    </Pressable>
  );
}

export default function Scanner() {
  const [permission, demander, verifier] = useCameraPermissions();
  const store = useStore();
  const [actif, setActif] = useState(false);
  const [lampe, setLampe] = useState(false);
  const [panne, setPanne] = useState(false);
  const [recherche, setRecherche] = useState(false);
  const [produit, setProduit] = useState(null);
  const [erreur, setErreur] = useState("");
  const lecture = useRef(null);
  const confirme = useRef(false);

  useFocusEffect(useCallback(() => {
    setActif(true);
    const abonnement = AppState.addEventListener("change", etat => {
      setActif(etat === "active");
      if (etat === "active") verifier().catch(() => setPanne(true));
      else setLampe(false);
    });
    return () => {
      abonnement.remove();
      lecture.current?.abort();
      lecture.current = null;
      setActif(false);
      setRecherche(false);
      setProduit(null);
      setErreur("");
      setLampe(false);
    };
  }, [verifier]));

  async function scanner({ data }) {
    // Bloquer aussi les événements déjà en attente avant le prochain rendu.
    if (lecture.current) return;
    const controle = new AbortController();
    lecture.current = controle;
    setRecherche(true);
    setLampe(false);
    try {
      const article = await lireProduit(data);
      if (lecture.current !== controle) return;
      confirme.current = false;
      setProduit(article);
    } catch (e) {
      if (lecture.current !== controle) return;
      setErreur(e.message);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    } finally {
      if (lecture.current === controle) setRecherche(false);
    }
  }

  function reprendre() {
    lecture.current = null;
    setErreur("");
    setProduit(null);
  }

  function confirmer(nombre) {
    if (confirme.current || store.getState().panier.enregistrement) return false;
    confirme.current = true;
    store.dispatch(ajouter({ ...produit, nombre }));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    return true;
  }

  if (produit) {
    return <FicheScan produit={produit} confirmer={confirmer} reprendre={reprendre} />;
  }

  if (!permission || !permission.granted || panne) {
    const reglages = permission && !permission.granted && !permission.canAskAgain;
    return (
      <View style={styles.centre}>
        <Text style={styles.explication}>
          {panne ? "Caméra indisponible. Fermez les autres applications qui l’utilisent."
            : !permission ? "Vérification de la caméra…"
            : reglages ? "Autorisez la caméra dans les réglages pour scanner les produits."
            : "Utilisez la caméra pour ajouter un produit au panier depuis son étiquette."}
        </Text>
        {panne ? <Bouton titre="Réessayer" action={() => setPanne(false)} />
          : permission && (!reglages || Platform.OS !== "web") ? (
            <Bouton titre={reglages ? "Ouvrir les réglages" : "Autoriser la caméra"}
              action={() => (reglages ? Linking.openSettings() : demander()).catch(() => setPanne(true))} />
          ) : null}
        <Bouton titre="Retour au catalogue" action={() => router.navigate("/drawer/tabs")} />
      </View>
    );
  }

  return (
    <SafeAreaView edges={["bottom"]} style={styles.page}>
      <View style={styles.apercu}>
        {actif && <CameraView style={StyleSheet.absoluteFill} facing="back" enableTorch={lampe}
          barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
          onMountError={() => setPanne(true)}
          onBarcodeScanned={recherche || erreur ? undefined : scanner} />}
        <View pointerEvents="none" style={styles.cadre} />
      </View>
      <View style={styles.bas}>
        <Text accessibilityLiveRegion="polite" style={[styles.message, !!erreur && styles.erreur]}>
          {erreur || (recherche ? "Recherche du produit…" : "Visez le QR code d’un produit EMSI")}
        </Text>
        {!!erreur && <Bouton titre="Réessayer" action={reprendre} />}
        <View style={styles.actions}>
          {Platform.OS !== "web" && <Bouton titre={lampe ? "Éteindre la lampe" : "Allumer la lampe"}
            action={() => setLampe(valeur => !valeur)} />}
          <Bouton titre="Voir le panier" action={() => router.navigate("/drawer/tabs/panier")} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#11283A" },
  centre: { flex: 1, justifyContent: "center", padding: 24, gap: 14, backgroundColor: "#F3F6FA" },
  explication: { color: "#172B4D", fontSize: 17, lineHeight: 25, textAlign: "center" },
  apercu: { flex: 1, alignItems: "center", justifyContent: "center" },
  cadre: { width: "65%", maxWidth: 260, aspectRatio: 1, borderWidth: 3, borderRadius: 18, borderColor: "white" },
  bas: { padding: 16, gap: 12 },
  message: { fontSize: 16, color: "white", textAlign: "center", lineHeight: 23 },
  erreur: { color: "#FFBEB5" },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 10, justifyContent: "center" },
  bouton: { backgroundColor: "#1D4ED8", padding: 14, borderRadius: 10, minHeight: 48, flexGrow: 1, flexBasis: "auto", maxHeight: 75, justifyContent: "center" },
  libelle: { fontWeight: "600", fontSize: 15, color: "white", textAlign: "center" },
});
