import { Button, StyleSheet, Text, View } from 'react-native';

import { useAuth } from '@/contexte/Authcontext';

export default function Settings() {
  const { user, logout } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Paramètres</Text>
      <Text>Configuration de l’application</Text>
      <Text>Connecté en tant que {user?.nom}</Text>
      <Button title="Se déconnecter" onPress={logout} color="#1D4ED8" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 12 },
  title: { fontSize: 28, fontWeight: '700' },
});
