import React, { useEffect, useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { useAuth } from '../../auth/AuthContext';
import { ReceiptDocument, ReimbursementRecord } from '../../../types/models';
import { receiptRepository } from '../ReceiptRepository';

type RootStackParamList = {
  ReceiptDetail: { receiptId: string };
};

export function ReceiptDetailScreen() {
  const route = useRoute<RouteProp<RootStackParamList, 'ReceiptDetail'>>();
  const navigation = useNavigation();
  const { userProfile } = useAuth();

  const [receipt, setReceipt] = useState<ReceiptDocument | null>(null);
  const [comment, setComment] = useState('');
  const [approvalComment, setApprovalComment] = useState('');
  const [reimbursementAmount, setReimbursementAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const isAdmin = userProfile?.role === 'admin' || userProfile?.role === 'owner';

  useEffect(() => {
    async function loadReceipt() {
      setLoading(true);
      try {
        const data = await receiptRepository.getById(route.params.receiptId);
        setReceipt(data);
        setReimbursementAmount(data?.amount ? data.amount.toFixed(2) : '');
      } catch (error) {
        Alert.alert('Unable to load receipt', (error as Error).message);
      } finally {
        setLoading(false);
      }
    }

    loadReceipt();
  }, [route.params.receiptId]);

  const refresh = async () => {
    if (!route.params.receiptId) return;
    const data = await receiptRepository.getById(route.params.receiptId);
    setReceipt(data);
  };

  const handleApproval = async (status: 'Approved' | 'Rejected') => {
    if (!receipt || !userProfile) return;

    const approvalRecord = {
      id: `${Date.now()}-${status}`,
      action: status,
      userId: userProfile.id,
      userName: userProfile.displayName,
      role: userProfile.role,
      comment: approvalComment.trim(),
      timestamp: new Date().toISOString()
    };

    setLoading(true);
    try {
      await receiptRepository.updateStatus(receipt.id, status, approvalRecord);
      await refresh();
      setApprovalComment('');
      Alert.alert('Success', `Receipt ${status.toLowerCase()} successfully.`);
    } catch (error) {
      Alert.alert('Update failed', (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleReimburse = async () => {
    if (!receipt || !userProfile) return;

    const amountValue = Number(reimbursementAmount);
    if (isNaN(amountValue) || amountValue <= 0) {
      Alert.alert('Invalid amount', 'Enter a valid reimbursement amount.');
      return;
    }

    const reimbursementRecord: ReimbursementRecord = {
      reimbursementAmount: amountValue,
      reimbursementStatus: 'Fully Reimbursed',
      reimbursementDate: new Date().toISOString(),
      reimbursementMethod: 'Manual',
      reimbursementReference: `REF-${Date.now()}`
    };

    const approvalRecord = {
      id: `${Date.now()}-Reimbursed`,
      action: 'Reimbursed',
      userId: userProfile.id,
      userName: userProfile.displayName,
      role: userProfile.role,
      comment: `Reimbursed ${amountValue.toFixed(2)}.`,
      timestamp: new Date().toISOString()
    };

    setLoading(true);
    try {
      await receiptRepository.updateReimbursement(receipt.id, reimbursementRecord, approvalRecord);
      await refresh();
      Alert.alert('Success', 'Receipt reimbursement recorded.');
    } catch (error) {
      Alert.alert('Update failed', (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!receipt || !userProfile || !comment.trim()) return;

    setLoading(true);
    try {
      await receiptRepository.addComment(receipt.id, `${userProfile.displayName}: ${comment.trim()}`);
      setComment('');
      await refresh();
    } catch (error) {
      Alert.alert('Comment failed', (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  if (!receipt) {
    return (
      <View style={styles.centered}>
        <Text style={styles.loadingText}>{loading ? 'Loading receipt…' : 'Receipt not found.'}</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Receipt Detail</Text>
      {receipt.uploadedImageUrl ? (
        <Image source={{ uri: receipt.uploadedImageUrl }} style={styles.image} />
      ) : (
        <View style={styles.placeholderImage}>
          <Text style={styles.placeholderText}>No image uploaded</Text>
        </View>
      )}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Receipt Info</Text>
        <Text style={styles.field}>Vendor: {receipt.vendor}</Text>
        <Text style={styles.field}>Amount: ${receipt.amount.toFixed(2)}</Text>
        <Text style={styles.field}>Date: {new Date(receipt.uploadDate).toLocaleDateString()}</Text>
        <Text style={styles.field}>Category: {receipt.category}</Text>
        <Text style={styles.field}>Status: {receipt.status}</Text>
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>OCR Data</Text>
        <Text style={styles.ocrText}>{receipt.ocrText || 'No OCR text available.'}</Text>
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Corrected Data</Text>
        <Text style={styles.field}>Vendor: {receipt.correctedData?.vendor ?? '–'}</Text>
        <Text style={styles.field}>Amount: {receipt.correctedData?.amount?.toFixed(2) ?? '–'}</Text>
        <Text style={styles.field}>Date: {receipt.correctedData?.date ?? '–'}</Text>
        <Text style={styles.field}>Category: {receipt.correctedData?.category ?? '–'}</Text>
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Approval History</Text>
        {receipt.approvalHistory.length === 0 ? (
          <Text style={styles.field}>No approval history yet.</Text>
        ) : (
          receipt.approvalHistory.map((record) => (
            <View key={record.id} style={styles.historyItem}>
              <Text style={styles.historyAction}>{record.action}</Text>
              <Text style={styles.historyMeta}>{record.userName} ({record.role})</Text>
              <Text style={styles.historyMeta}>{new Date(record.timestamp).toLocaleString()}</Text>
              {record.comment ? <Text style={styles.historyComment}>{record.comment}</Text> : null}
            </View>
          ))
        )}
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Reimbursement History</Text>
        {receipt.reimbursementHistory.length === 0 ? (
          <Text style={styles.field}>No reimbursement history yet.</Text>
        ) : (
          receipt.reimbursementHistory.map((record, index) => (
            <View key={index} style={styles.historyItem}>
              <Text style={styles.historyAction}>{record.reimbursementStatus}</Text>
              <Text style={styles.historyMeta}>Amount: ${record.reimbursementAmount.toFixed(2)}</Text>
              <Text style={styles.historyMeta}>Date: {record.reimbursementDate ?? '–'}</Text>
              <Text style={styles.historyComment}>Method: {record.reimbursementMethod ?? '–'}</Text>
              <Text style={styles.historyComment}>Reference: {record.reimbursementReference ?? '–'}</Text>
            </View>
          ))
        )}
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Comments</Text>
        {receipt.comments?.length ? (
          receipt.comments.map((entry, index) => (
            <Text key={index} style={styles.field}>{entry}</Text>
          ))
        ) : (
          <Text style={styles.field}>No comments yet.</Text>
        )}
        <TextInput
          style={styles.commentInput}
          placeholder="Add a comment"
          placeholderTextColor="#94a3b8"
          value={comment}
          onChangeText={setComment}
        />
        <TouchableOpacity style={styles.commentButton} onPress={handleAddComment} disabled={!comment.trim() || loading}>
          <Text style={styles.commentButtonText}>Save Comment</Text>
        </TouchableOpacity>
      </View>
      {isAdmin ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Approval Comment</Text>
          <TextInput
            style={styles.commentInput}
            placeholder="Optional approval note"
            placeholderTextColor="#94a3b8"
            value={approvalComment}
            onChangeText={setApprovalComment}
          />
        </View>
      ) : null}
      {isAdmin ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Reimbursement Amount</Text>
          <TextInput
            style={styles.commentInput}
            placeholder="Reimbursement amount"
            placeholderTextColor="#94a3b8"
            keyboardType="decimal-pad"
            value={reimbursementAmount}
            onChangeText={setReimbursementAmount}
          />
        </View>
      ) : null}
      {isAdmin ? (
        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.rejectButton} onPress={() => handleApproval('Rejected')} disabled={loading}>
            <Text style={styles.actionText}>Reject</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.approveButton} onPress={() => handleApproval('Approved')} disabled={loading}>
            <Text style={styles.actionText}>Approve</Text>
          </TouchableOpacity>
        </View>
      ) : null}
      {isAdmin ? (
        <TouchableOpacity style={styles.reimburseButton} onPress={handleReimburse} disabled={loading}>
          <Text style={styles.actionText}>Mark Reimbursed</Text>
        </TouchableOpacity>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: '#0f172a'
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0f172a'
  },
  loadingText: {
    color: '#f8fafc'
  },
  title: {
    color: '#f8fafc',
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 20
  },
  image: {
    width: '100%',
    height: 240,
    borderRadius: 16,
    marginBottom: 20,
    backgroundColor: '#1f2937'
  },
  placeholderImage: {
    width: '100%',
    height: 240,
    borderRadius: 16,
    marginBottom: 20,
    backgroundColor: '#1f2937',
    justifyContent: 'center',
    alignItems: 'center'
  },
  placeholderText: {
    color: '#94a3b8'
  },
  section: {
    marginBottom: 20
  },
  sectionTitle: {
    color: '#f8fafc',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12
  },
  field: {
    color: '#cbd5e1',
    marginBottom: 8
  },
  ocrText: {
    color: '#cbd5e1',
    backgroundColor: '#111827',
    borderRadius: 12,
    padding: 14,
    minHeight: 100
  },
  historyItem: {
    backgroundColor: '#111827',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12
  },
  historyAction: {
    color: '#38bdf8',
    fontWeight: '700',
    marginBottom: 4
  },
  historyMeta: {
    color: '#cbd5e1',
    marginBottom: 2
  },
  historyComment: {
    color: '#94a3b8'
  },
  commentInput: {
    backgroundColor: '#111827',
    color: '#f8fafc',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12
  },
  commentButton: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#2563eb',
    alignItems: 'center'
  },
  commentButtonText: {
    color: '#fff',
    fontWeight: '600'
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12
  },
  approveButton: {
    flex: 1,
    backgroundColor: '#22c55e',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginLeft: 8
  },
  rejectButton: {
    flex: 1,
    backgroundColor: '#ef4444',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginRight: 8
  },
  reimburseButton: {
    backgroundColor: '#f59e0b',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center'
  },
  actionText: {
    color: '#fff',
    fontWeight: '700'
  }
});
