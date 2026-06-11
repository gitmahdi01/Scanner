import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthNavigator } from './AuthNavigator';
import { ReceiptListScreen } from '../features/receipts/screens/ReceiptListScreen';
import { ReceiptUploadScreen } from '../features/receipts/screens/ReceiptUploadScreen';
import { ReceiptDetailScreen } from '../features/receipts/screens/ReceiptDetailScreen';
import { ReportScreen } from '../features/reports/ReportScreen';
import { useAuth } from '../features/auth/AuthContext';
import { View, Text, StyleSheet } from 'react-native';

const Stack = createNativeStackNavigator();

function LoadingScreen() {
  return (
    <View style={styles.loadingContainer}>
      <Text style={styles.loadingText}>Loading authentication state…</Text>
    </View>
  );
}

export function AppNavigator() {
  const { initialized, isAuthenticated } = useAuth();

  if (!initialized) {
    return <LoadingScreen />;
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        <>
          <Stack.Screen name="Receipts" component={ReceiptListScreen} />
          <Stack.Screen name="ReceiptUpload" component={ReceiptUploadScreen} />
          <Stack.Screen name="ReceiptDetail" component={ReceiptDetailScreen} />
          <Stack.Screen name="Reports" component={ReportScreen} />
        </>
      ) : (
        <Stack.Screen name="Auth" component={AuthNavigator} />
      )}
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0f172a'
  },
  loadingText: {
    color: '#f8fafc',
    fontSize: 16
  }
});
