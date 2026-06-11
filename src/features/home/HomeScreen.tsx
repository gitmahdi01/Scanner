import React from 'react';
import { Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import { useAuth } from '../auth/AuthContext';

export function HomeScreen() {
  const { userProfile, signOut } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>ReceiptsApp Dashboard</Text>
      {userProfile ? (
        <>
          <Text style={styles.body}>Signed in as {userProfile.displayName}</Text>
          <Text style={styles.body}>Email: {userProfile.email}</Text>
          <Text style={styles.body}>School: {userProfile.schoolId}</Text>
          <Text style={styles.body}>Role: {userProfile.role}</Text>
          <TouchableOpacity style={styles.button} onPress={signOut}>
            <Text style={styles.buttonText}>Sign Out</Text>
          </TouchableOpacity>
        </>
      ) : (
        <Text style={styles.body}>Loading profile…</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    backgroundColor: '#0f172a'
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#f8fafc',
    marginBottom: 12
  },
  body: {
    fontSize: 16,
    color: '#cbd5e1',
    lineHeight: 24,
    marginBottom: 12
  },
  button: {
    marginTop: 24,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#2563eb',
    alignItems: 'center'
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600'
  }
});
