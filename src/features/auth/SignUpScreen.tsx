import React, { useEffect, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { Text, TextInput, TouchableOpacity, View, StyleSheet, ScrollView, Platform } from 'react-native';
import { useAuth } from './AuthContext';
import { SchoolRecord } from '../../types/models';

export function SignUpScreen() {
  const navigation = useNavigation();
  const { signUp, schools } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedSchoolId, setSelectedSchoolId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (schools.length > 0 && !selectedSchoolId) setSelectedSchoolId(schools[0].id);
  }, [schools]);

  const handleSubmit = async () => {
    setError('');
    if (!displayName || !email || !password) { setError('All fields are required.'); return; }
    if (!selectedSchoolId) { setError('Please select a school.'); return; }
    setLoading(true);
    try {
      await signUp(email.trim(), password, displayName.trim(), selectedSchoolId);
    } catch (e: any) {
      setError(e.message ?? 'Sign up failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps='handled'>
      <View style={styles.card}>
        <Text style={styles.eyebrow}>RECEIPTS</Text>
        <Text style={styles.title}>Create account</Text>
        <Text style={styles.subtitle}>Get started with your organization</Text>
        {error ? <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View> : null}
        <Text style={styles.label}>Full name</Text>
        <TextInput style={styles.input} placeholder='Jane Smith' placeholderTextColor='#4b5563' value={displayName} onChangeText={setDisplayName} />
        <Text style={styles.label}>Email</Text>
        <TextInput style={styles.input} placeholder='you@example.com' placeholderTextColor='#4b5563' keyboardType='email-address' autoCapitalize='none' value={email} onChangeText={setEmail} />
        <Text style={styles.label}>Password</Text>
        <TextInput style={styles.input} placeholder='Min. 6 characters' placeholderTextColor='#4b5563' secureTextEntry value={password} onChangeText={setPassword} />
        <Text style={styles.label}>School</Text>
        {schools.length === 0
          ? <View style={styles.emptySchool}><Text style={styles.emptySchoolText}>No schools configured yet. Contact your administrator.</Text></View>
          : <View style={styles.schoolRow}>
              {schools.map((s: SchoolRecord) => (
                <TouchableOpacity
                  key={s.id}
                  style={[styles.schoolChip, selectedSchoolId === s.id && styles.schoolChipSelected]}
                  onPress={() => setSelectedSchoolId(s.id)}
                >
                  <Text style={[styles.schoolChipText, selectedSchoolId === s.id && styles.schoolChipTextSelected]}>{s.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
        }
        <TouchableOpacity style={[styles.button, (loading || schools.length === 0) && styles.buttonDisabled]} onPress={handleSubmit} disabled={loading || schools.length === 0}>
          <Text style={styles.buttonText}>{loading ? 'Creating account...' : 'Sign Up'}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('SignIn' as never)}>
          <Text style={styles.link}>Already have an account? <Text style={styles.linkAccent}>Sign in</Text></Text>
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
  schoolRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  schoolChip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 20, backgroundColor: '#1e293b', borderWidth: 1, borderColor: '#334155' },
  schoolChipSelected: { backgroundColor: '#1d4ed8', borderColor: '#3b82f6' },
  schoolChipText: { color: '#94a3b8', fontSize: 14, fontWeight: '500' },
  schoolChipTextSelected: { color: '#fff', fontWeight: '600' },
  emptySchool: { backgroundColor: '#1e293b', borderRadius: 10, padding: 14, marginBottom: 20 },
  emptySchoolText: { color: '#64748b', fontSize: 14 },
  button: { backgroundColor: '#3b82f6', borderRadius: 10, padding: 16, alignItems: 'center', marginTop: 8, marginBottom: 24 },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  link: { textAlign: 'center', color: '#64748b', fontSize: 14 },
  linkAccent: { color: '#3b82f6', fontWeight: '600' }
});
