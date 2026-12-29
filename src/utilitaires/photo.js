import * as ImagePicker from "expo-image-picker";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { Platform } from "react-native";

export async function choisirPhoto(camera) {
  if (camera && Platform.OS !== "web") {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      throw new Error("Caméra refusée. Choisissez une photo dans la galerie ou continuez sans photo.");
    }
  }
  const ouvrir = camera ? ImagePicker.launchCameraAsync : ImagePicker.launchImageLibraryAsync;
  const resultat = await ouvrir({ mediaTypes: ["images"], allowsMultipleSelection: false });
  if (resultat.canceled) return null;

  const { uri, width, height } = resultat.assets[0];
  const contexte = ImageManipulator.manipulate(uri);
  if (Math.max(width, height) > 1280) {
    contexte.resize(width >= height ? { width: 1280 } : { height: 1280 });
  }
  const rendu = await contexte.renderAsync();
  const photo = await rendu.saveAsync({ format: SaveFormat.JPEG, compress: 0.72, base64: true });
  if (!photo.base64 || photo.base64.length > 1400000) {
    throw new Error("Photo trop volumineuse. Choisissez une autre image.");
  }
  return photo.base64;
}
