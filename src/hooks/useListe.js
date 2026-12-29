import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

import { avecDelai } from "@/utilitaires/delai";

// Affiche la liste locale, puis celle de Supabase. Elle est relue à chaque retour sur l'écran.
export function useListe(charger, secours) {
  const [etat, setEtat] = useState({ liste: secours, source: "Chargement depuis Supabase…" });

  useFocusEffect(useCallback(() => {
    let actif = true;
    avecDelai(charger()).then(
      (liste) => { if (actif) setEtat({ liste, source: "Données Supabase" }); },
      () => { if (actif) setEtat({ liste: secours, source: "Liste locale (Supabase indisponible)" }); }
    );
    return () => { actif = false; };
  }, [charger, secours]));

  return etat;
}
