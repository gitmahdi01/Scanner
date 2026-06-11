import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../auth/AuthContext';
import { receiptRepository } from '../ReceiptRepository';
import { ReceiptDocument } from '../../../types/models';

export function ReceiptListScreen() {
  const navigation = useNavigation();
  const { userProfile } = useAuth();
  const [receipts, setReceipts] = useState<ReceiptDocument[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadReceipts() {
      if (!userProfile) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const receiptsData = await receiptRepository.getAllBySchool(userProfile.schoolId);
        setReceipts(receiptsData);
      } catch (error) {
        console.error('Failed to load receipts', error);
      } finally {
        setLoading(false);
      }
    }

    loadReceipts();
  }, [userProfile]);

  const renderReceipt = ({ item }: { item: ReceiptDocument }) => (
    <TouchableOpacity style={styles.receiptCard} onPress={() => navigation.navigate('ReceiptDetail' as never, { receiptId: item.id } as never)}>
      <Text style={styles.vendor}>{item.vendor}</Text>
      <Text style={styles.details}>{item.category}</Text>
      <View style={styles.row}>
        <Text style={styles.amount}>${item.amount.toFixed(2)}</Text>
        <Text style={styles.status}>{item.status}</Text>
      </View>
      <Text style={styles.date}>{new Date(item.uploadDate).toLocaleDateString()}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Receipts</Text>
        <View style={styles.actionsRow}>
          <TouchableOpacity style={[styles.button, styles.buttonSpacer]} onPress={() => navigation.navigate('Reports' as never)}>
            <Text style={styles.buttonText}>Reports</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('ReceiptUpload' as never)}>
            <Text style={styles.buttonText}>Upload</Text>
          </TouchableOpacity>
        </View>
      </View>
      {loading ? (
        <ActivityIndicator size="large" color="#60a5fa" style={styles.loader} />
      ) : receipts.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No receipts submitted yet.</Text>
          <Text style={styles.emptySubtext}>Start by uploading a receipt for your school.</Text>
        </View>
      ) : (
        <FlatList
          data={receipts}
          keyExtractor={(item) => item.id}
          renderItem={renderReceipt}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: '#0f172a'
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  buttonSpacer: {
    marginRight: 8
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#f8fafc'
  },
  button: {
    backgroundColor: '#2563eb',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600'
  },
  loader: {
    marginTop: 24
  },
  emptyState: {
    marginTop: 48
  },
  emptyText: {
    color: '#f8fafc',
    fontSize: 18,
    fontWeight: '600'
  },
  emptySubtext: {
    color: '#cbd5e1',
    marginTop: 8
  },
  list: {
    paddingBottom: 32
  },
  receiptCard: {
    backgroundColor: '#111827',
    borderRadius: 16,
    padding: 18,
    marginBottom: 16
  },
  vendor: {
    color: '#f8fafc',
    fontSize: 18,
    fontWeight: '700'
  },
  details: {
    color: '#94a3b8',
    marginTop: 4,
    marginBottom: 12
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8
  },
  amount: {
    color: '#38bdf8',
    fontWeight: '700'
  },
  status: {
    color: '#a78bfa',
    fontWeight: '600'
  },
  date: {
    color: '#cbd5e1'
  }
});
