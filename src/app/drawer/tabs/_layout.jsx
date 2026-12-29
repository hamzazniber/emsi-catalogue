import { Tabs } from "expo-router";
import { SymbolView } from "expo-symbols";

import { useSelector } from "react-redux";

export default function TabsLayout() {
  const nombre = useSelector((state) =>
    state.panier.articles.reduce((somme, article) => somme + article.quantite, 0)
  );

  return (
    <Tabs>
      <Tabs.Screen
        name="index"
        options={{ title: "Articles" }}
      />

      <Tabs.Screen
        name="clients"
        options={{ title: "Clients" }}
      />
      <Tabs.Screen
        name="panier"
        options={{
          title: "Panier",
          tabBarIcon: ({ color, size }) => (
            <SymbolView
              name={{ ios: "cart", android: "shopping_cart", web: "shopping_cart" }}
              tintColor={color}
              size={size}
            />
          ),
          tabBarBadge: nombre > 0 ? nombre : undefined,
        }}
      />
      <Tabs.Screen
        name="profil"
        options={{ title: "Profil" }}
      />
    </Tabs>
  );
}
