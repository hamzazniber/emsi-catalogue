import { type ComponentRef, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/contexte/Authcontext';
import { users } from '@/data/users';

export default function Login() {
  const { login } = useAuth();
  const [identifiant, setIdentifiant] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const passwordInput = useRef<ComponentRef<typeof TextInput>>(null);

  async function handleLogin() {
    if (envoi) return;
    if (!identifiant.trim() || !motDePasse) {
      setErreur('Veuillez saisir votre identifiant et votre mot de passe.');
      return;
    }

    setErreur('');
    setEnvoi(true);
    if (!(await login(identifiant.trim(), motDePasse))) {
      setErreur('Identifiant ou mot de passe incorrect.');
    }
    setEnvoi(false);
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled">
          <View style={styles.card}>
            <Text style={styles.brand}>Catalogue EMSI</Text>
            <Text style={styles.title} accessibilityRole="header">Connexion</Text>
            <Text style={styles.subtitle}>
              Connectez-vous pour accéder aux articles et aux clients.
            </Text>

            <View style={styles.field}>
              <Text style={styles.label}>Identifiant</Text>
              <TextInput
                accessibilityLabel="Identifiant"
                style={styles.input}
                value={identifiant}
                onChangeText={(value) => { setIdentifiant(value); setErreur(''); }}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="username"
                placeholder="Votre identifiant"
                placeholderTextColor="#64748B"
                returnKeyType="next"
                submitBehavior="submit"
                onSubmitEditing={() => passwordInput.current?.focus()}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Mot de passe</Text>
              <TextInput
                ref={passwordInput}
                accessibilityLabel="Mot de passe"
                style={styles.input}
                value={motDePasse}
                onChangeText={(value) => { setMotDePasse(value); setErreur(''); }}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="current-password"
                secureTextEntry
                placeholder="Votre mot de passe"
                placeholderTextColor="#64748B"
                returnKeyType="go"
                onSubmitEditing={handleLogin}
              />
            </View>

            {erreur ? (
              <Text style={styles.error} accessibilityRole="alert" accessibilityLiveRegion="polite">
                {erreur}
              </Text>
            ) : null}

            <Pressable
              accessibilityRole="button"
              onPress={handleLogin}
              style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}>
              <Text style={styles.buttonText}>{envoi ? 'Connexion…' : 'Se connecter'}</Text>
            </Pressable>

            <View style={styles.demo}>
              <Text style={styles.demoTitle}>Démonstration locale</Text>
              <Text style={styles.demoText}>Comptes de démonstration :</Text>
              {users.map((compte) => (
                <Text key={compte.id} style={styles.demoText}>
                  {compte.login} / {compte.motDePasse}
                </Text>
              ))}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F6FA' },
  flex: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  card: { width: '100%', maxWidth: 440, alignSelf: 'center', backgroundColor: '#FFFFFF', borderRadius: 16, padding: 24, gap: 18 },
  brand: { color: '#1D4ED8', fontSize: 16, fontWeight: '700' },
  title: { color: '#0F172A', fontSize: 30, fontWeight: '700' },
  subtitle: { color: '#475569', fontSize: 16, lineHeight: 23 },
  field: { gap: 8 },
  label: { color: '#0F172A', fontSize: 16, fontWeight: '600' },
  input: { minHeight: 50, borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 12, color: '#0F172A', backgroundColor: '#FFFFFF', fontSize: 16 },
  error: { color: '#B91C1C', fontSize: 14, lineHeight: 21 },
  button: { minHeight: 50, justifyContent: 'center', alignItems: 'center', backgroundColor: '#1D4ED8', borderRadius: 8, padding: 14 },
  buttonPressed: { opacity: 0.8 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  demo: { backgroundColor: '#EFF6FF', borderRadius: 8, padding: 14, gap: 6 },
  demoTitle: { color: '#1E40AF', fontSize: 14, fontWeight: '700' },
  demoText: { color: '#334155', fontSize: 14, lineHeight: 21 },
});
