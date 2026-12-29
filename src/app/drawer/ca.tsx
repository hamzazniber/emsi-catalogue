import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useAuth } from '@/contexte/Authcontext';

export default function CA() {
  const { user } = useAuth();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.title} accessibilityRole="header">CA</Text>
        <Text style={styles.text}>Bienvenue, {user?.nom}.</Text>
        <Text style={styles.text}>Cet espace est réservé au compte administrateur.</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F6FA' },
  content: { padding: 24 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 24, gap: 16 },
  title: { fontSize: 26, fontWeight: '700', color: '#1D4ED8' },
  text: { fontSize: 16, lineHeight: 24, color: '#334155' },
});
