import React, { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { Text, TextInput, TouchableOpacity, View, StyleSheet, ScrollView, Platform } from 'react-native';
import { useAuth } from './AuthContext';

export function SignInScreen() {
  const navigation = useNavigation();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setError('');
    if (!email || !password) { setError('Email and password are required.'); return; }
    setLoading(true);
    try {
      await signIn(email.trim(), password);
    } catch (e: any) {
      setError(e.message ?? 'Sign in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps='handled'>
      <View style={styles.card}>
        <Text style={styles.eyebrow}>RECEIPTS</Text>
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>Sign in to your account</Text>
        {error ? <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View> : null}
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          placeholder='you@example.com'
          placeholderTextColor='#4b5563'
          keyboardType='email-address'
          autoCapitalize='none'
          value={email}
          onChangeText={setEmail}
        />
        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          placeholder='••••••••'
          placeholderTextColor='#4b5563'
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />
        <TouchableOpacity style={[styles.button, loading && styles.buttonDisabled]} onPress={handleSubmit} disabled={loading}>
          <Text style={styles.buttonText}>{loading ? 'Signing in...' : 'Sign In'}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('SignUp' as never)}>
          <Text style={styles.link}>Don't have an account? <Text style={styles.linkAccent}>Create one</Text></Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#080b14', minHeight: Platform.OS === 'web' ? ('100vh' as any) : undefined, padding: 24 },
  card: { width: '100%', maxWidth: 420, backgroundColor: '#0f172a', borderRadius: 20, padding: 32, borderWidth: 1, borderColor: '#1e293b' },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 3, color: '#3b82f6', marginBottom: 16 },
  title: { fontSize: 28, fontWeight: '700', color: '#f1f5f9', marginBottom: 6 },
  subtitle: { fontSize: 15, color: '#64748b', marginBottom: 28 },
  errorBox: { backgroundColor: '#1e0a0a', borderWidth: 1, borderColor: '#7f1d1d', borderRadius: 10, padding: 12, marginBottom: 20 },
  errorText: { color: '#fca5a5', fontSize: 14 },
  label: { fontSize: 13, fontWeight: '600', color: '#94a3b8', marginBottom: 6, marginTop: 4 },
  input: { backgroundColor: '#1e293b', borderWidth: 1, borderColor: '#334155', borderRadius: 10, padding: 14, color: '#f1f5f9', fontSize: 15, marginBottom: 16 },
  button: { backgroundColor: '#3b82f6', borderRadius: 10, padding: 16, alignItems: 'center', marginTop: 8, marginBottom: 24 },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  link: { textAlign: 'center', color: '#64748b', fontSize: 14 },
  linkAccent: { color: '#3b82f6', fontWeight: '600' }
});
