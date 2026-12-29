import { Drawer } from 'expo-router/drawer';

import { useAuth } from '@/contexte/Authcontext';

export default function DrawerLayout() {
  const { user } = useAuth();

  return (
    <Drawer screenOptions={{ drawerActiveTintColor: '#1D4ED8' }}>
      <Drawer.Screen
        name="tabs"
        options={{ title: 'Application commerciale', drawerLabel: 'Accueil' }}
      />
      <Drawer.Screen
        name="commandes"
        options={{ title: 'Commandes sauvegardées', drawerLabel: 'Commandes sauvegardées' }}
      />
      <Drawer.Screen
        name="apropos"
        options={{ title: 'À propos', drawerLabel: 'À propos' }}
      />
      <Drawer.Screen
        name="parametre"
        options={{ title: 'Paramètres', drawerLabel: 'Paramètres' }}
      />
      <Drawer.Protected guard={user?.login === 'admin'}>
        <Drawer.Screen
          name="ca"
          options={{ title: 'CA', drawerLabel: 'CA' }}
        />
      </Drawer.Protected>
    </Drawer>
  );
}
