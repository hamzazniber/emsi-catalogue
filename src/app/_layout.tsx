import { Stack } from "expo-router";
import { useEffect } from "react";
import { Provider } from "react-redux";
import { AuthProvider, useAuth } from "../contexte/Authcontext";
import { initDB } from "../db/database";
import { store } from "../redux/store";

export default function RootLayout() {
  useEffect(() => {
    initDB().catch((erreur) => console.error("Initialisation de SQLite impossible", erreur));
  }, []);

  return (
    <Provider store={store}>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </Provider>
  );
}

function RootNavigator() {
  const { user } = useAuth();

  return (
    <Stack>
      <Stack.Protected guard={!user}>
        <Stack.Screen name="login" options={{ headerShown: false }} />
      </Stack.Protected>

      <Stack.Protected guard={!!user}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="drawer" options={{ headerShown: false }} />

        <Stack.Screen name="details" options={{ title: "Détails article" }} />
        <Stack.Screen name="scanner" options={{ title: "Scanner un produit" }} />

        <Stack.Screen name="detail-client" options={{ title: "Détail client" }} />
        <Stack.Screen name="explore" />
      </Stack.Protected>
    </Stack>
  );
}
