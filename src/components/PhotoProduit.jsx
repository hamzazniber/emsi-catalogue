import { Image } from "expo-image";
import { View } from "react-native";

// Chaque case de la planche correspond à une référence, indépendamment du tri du catalogue.
const references = [
  "ART001", "ART002", "ART003", "ART004",
  "ART005", "ART006", "ART007", "ART008",
  "ART009", "ART010", "ART011", "ART012",
];

export default function PhotoProduit({ code, nom }) {
  const index = references.indexOf(code);
  if (index < 0) return null;
  const colonne = index % 4;
  const ligne = Math.floor(index / 4);
  return (
    <View style={{ width: "100%", maxWidth: 240, alignSelf: "center", aspectRatio: 1, overflow: "hidden" }}>
      <Image
        source={require("../../assets/images/catalogue-emsi.png")}
        accessible accessibilityLabel={`Illustration de ${nom}`}
        contentFit="fill"
        style={{
          position: "absolute", width: "400%", height: "300%",
          left: `-${colonne * 100}%`, top: `-${ligne * 100}%`,
        }}
      />
    </View>
  );
}
