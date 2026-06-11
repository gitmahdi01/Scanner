import React from 'react';
import { useNavigation } from '@react-navigation/native';
import { Text, TouchableOpacity, View, StyleSheet, ScrollView, Platform } from 'react-native';

export function OnboardingScreen() {
  const navigation = useNavigation();

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <View style={styles.card}>
        <Text style={styles.eyebrow}>RECEIPTS</Text>
        <Text style={styles.title}>Receipt management{'\n'}that works for teams</Text>
        <Text style={styles.subtitle}>
          Role-based access, multi-school support, and streamlined reimbursement — all in one place.
        </Text>
        <TouchableOpacity style={styles.primaryButton} onPress={() => navigation.navigate('SignIn' as never)}>
          <Text style={styles.primaryButtonText}>Sign In</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.navigate('SignUp' as never)}>
          <Text style={styles.secondaryButtonText}>Create Account</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#080b14', minHeight: Platform.OS === 'web' ? ('100vh' as any) : undefined, padding: 24 },
  card: { width: '100%', maxWidth: 420, backgroundColor: '#0f172a', borderRadius: 20, padding: 40, borderWidth: 1, borderColor: '#1e293b' },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 3, color: '#3b82f6', marginBottom: 20 },
  title: { fontSize: 32, fontWeight: '700', color: '#f1f5f9', lineHeight: 42, marginBottom: 16 },
  subtitle: { fontSize: 15, color: '#64748b', lineHeight: 24, marginBottom: 40 },
  primaryButton: { backgroundColor: '#3b82f6', borderRadius: 10, padding: 16, alignItems: 'center', marginBottom: 12 },
  primaryButtonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  secondaryButton: { backgroundColor: '#1e293b', borderRadius: 10, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: '#334155' },
  secondaryButtonText: { color: '#94a3b8', fontWeight: '600', fontSize: 15 }
});