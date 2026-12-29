import * as Location from "expo-location";

async function avecDelai(requete, duree) {
  let minuterie;
  try {
    return await Promise.race([
      requete,
      new Promise(resolve => { minuterie = setTimeout(() => resolve(null), duree); }),
    ]);
  } finally {
    clearTimeout(minuterie);
  }
}

export async function lirePosition() {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") return null;
    const position = await avecDelai(
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }), 10000
    );
    if (!position) return null;
    const { latitude, longitude } = position.coords;
    let ville = null;
    try {
      const adresses = await avecDelai(Location.reverseGeocodeAsync({ latitude, longitude }), 4000);
      ville = adresses?.[0]?.city || adresses?.[0]?.region || null;
    } catch {
      // Sans géocodage, les coordonnées suffisent pour la carte.
    }
    return { latitude, longitude, ville };
  } catch {
    return null;
  }
}
