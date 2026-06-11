import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import { reportRepository } from './ReportRepository';
import { exportService } from './ExportService';
import { ReceiptCategory, ReceiptDocument } from '../../types/models';
import { userRepository } from '../auth/UserRepository';

const statuses: ReceiptDocument['status'][] = ['Draft', 'Submitted', 'Approved', 'Rejected', 'Reimbursed'];
const categories: ReceiptCategory[] = [
  'Office Supplies',
  'Classroom Materials',
  'Technology',
  'Travel',
  'Food & Refreshments',
  'Maintenance',
  'Events',
  'Training',
  'Other'
];

export function ReportScreen() {
  const { userProfile, schools } = useAuth();
  const [receipts, setReceipts] = useState<ReceiptDocument[]>([]);
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<{ id: string; displayName: string }[]>([]);
  const [selectedSchoolId, setSelectedSchoolId] = useState<string>(userProfile?.schoolId ?? '');
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<ReceiptDocument['status'] | ''>('');
  const [selectedCategory, setSelectedCategory] = useState<ReceiptCategory | ''>('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    async function loadUsers() {
      if (!userProfile) {
        setUsers([]);
        return;
      }

      if (userProfile.role === 'owner') {
        const allUsers = await userRepository.list();
        setUsers(allUsers.map((user) => ({ id: user.id, displayName: user.displayName })));
      } else {
        const schoolUsers = await userRepository.listBySchool(userProfile.schoolId);
        setUsers(schoolUsers.map((user) => ({ id: user.id, displayName: user.displayName })));
      }
    }

    loadUsers();
  }, [userProfile]);

  const buildFilters = () => {
    const filters: {
      schoolId?: string;
      userId?: string;
      status?: ReceiptDocument['status'];
      category?: ReceiptCategory;
      startDate?: string;
      endDate?: string;
    } = {};

    if (userProfile?.role !== 'owner') {
      filters.schoolId = userProfile?.schoolId;
    } else if (selectedSchoolId) {
      filters.schoolId = selectedSchoolId;
    }

    if (selectedUserId) {
      filters.userId = selectedUserId;
    }
    if (selectedStatus) {
      filters.status = selectedStatus;
    }
    if (selectedCategory) {
      filters.category = selectedCategory;
    }
    if (startDate) {
      filters.startDate = startDate;
    }
    if (endDate) {
      filters.endDate = endDate;
    }

    return filters;
  };

  const loadReceipts = async () => {
    setLoading(true);
    try {
      const filters = buildFilters();
      const results = await reportRepository.getReceiptsByFilters(filters);
      setReceipts(results);
    } catch (error) {
      Alert.alert('Failed to load report', (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReceipts();
  }, [userProfile, selectedSchoolId, selectedUserId, selectedStatus, selectedCategory, startDate, endDate]);

  const summary = useMemo(() => {
    const totals = {
      submitted: 0,
      approved: 0,
      reimbursed: 0,
      pending: 0
    };
    receipts.forEach((receipt) => {
      if (receipt.status === 'Submitted') totals.submitted += 1;
      if (receipt.status === 'Approved') totals.approved += 1;
      if (receipt.status === 'Reimbursed') totals.reimbursed += 1;
      if (receipt.status === 'Draft' || receipt.status === 'Submitted') totals.pending += 1;
    });
    return totals;
  }, [receipts]);

  const handleExport = async (type: 'csv' | 'xlsx' | 'pdf') => {
    setLoading(true);
    try {
      if (type === 'csv') {
        await exportService.exportReceiptsToCsv(receipts);
      } else if (type === 'xlsx') {
        await exportService.exportReceiptsToXlsx(receipts);
      } else {
        await exportService.exportReceiptsToPdf(receipts);
      }
    } catch (error) {
      Alert.alert('Export failed', (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const schoolOptions = userProfile?.role === 'owner' ? schools : schools.filter((school) => school.id === userProfile?.schoolId);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Reporting</Text>
      <View style={styles.filterRow}>
        {userProfile?.role === 'owner' ? (
          <TextInput
            style={[styles.input, styles.filterInput]}
            placeholder="School ID"
            placeholderTextColor="#94a3b8"
            value={selectedSchoolId}
            onChangeText={setSelectedSchoolId}
          />
        ) : null}
        <TextInput
          style={[styles.input, styles.filterInput]}
          placeholder="User ID"
          placeholderTextColor="#94a3b8"
          value={selectedUserId}
          onChangeText={setSelectedUserId}
        />
      </View>
      <View style={styles.filterRow}>
        <TextInput
          style={[styles.input, styles.filterInput]}
          placeholder="Status"
          placeholderTextColor="#94a3b8"
          value={selectedStatus}
          onChangeText={(text) => setSelectedStatus(text as ReceiptDocument['status'] | '')}
        />
        <TextInput
          style={[styles.input, styles.filterInput]}
          placeholder="Category"
          placeholderTextColor="#94a3b8"
          value={selectedCategory}
          onChangeText={(text) => setSelectedCategory(text as ReceiptCategory | '')}
        />
      </View>
      <View style={styles.filterRow}>
        <TextInput
          style={[styles.input, styles.filterInput]}
          placeholder="Start date (YYYY-MM-DD)"
          placeholderTextColor="#94a3b8"
          value={startDate}
          onChangeText={setStartDate}
        />
        <TextInput
          style={[styles.input, styles.filterInput]}
          placeholder="End date (YYYY-MM-DD)"
          placeholderTextColor="#94a3b8"
          value={endDate}
          onChangeText={setEndDate}
        />
      </View>
      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Submitted</Text>
          <Text style={styles.summaryValue}>{summary.submitted}</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Approved</Text>
          <Text style={styles.summaryValue}>{summary.approved}</Text>
        </View>
      </View>
      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Reimbursed</Text>
          <Text style={styles.summaryValue}>{summary.reimbursed}</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Pending</Text>
          <Text style={styles.summaryValue}>{summary.pending}</Text>
        </View>
      </View>
      <View style={styles.exportRow}>
        <TouchableOpacity style={styles.exportButton} onPress={() => handleExport('csv')} disabled={loading}>
          <Text style={styles.exportButtonText}>Export CSV</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.exportButton} onPress={() => handleExport('xlsx')} disabled={loading}>
          <Text style={styles.exportButtonText}>Export XLSX</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.exportButton} onPress={() => handleExport('pdf')} disabled={loading}>
          <Text style={styles.exportButtonText}>Export PDF</Text>
        </TouchableOpacity>
      </View>
      {loading ? (
        <ActivityIndicator color="#60a5fa" style={styles.loader} />
      ) : (
        <FlatList
          data={receipts}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.receiptItem}>
              <Text style={styles.receiptVendor}>{item.vendor}</Text>
              <Text style={styles.receiptMeta}>{item.category} • {item.status}</Text>
              <Text style={styles.receiptMeta}>${item.amount.toFixed(2)} • {new Date(item.uploadDate).toLocaleDateString()}</Text>
            </View>
          )}
          ListEmptyComponent={<Text style={styles.emptyText}>No receipts match the selected filters.</Text>}
          contentContainerStyle={receipts.length === 0 ? styles.emptyContainer : undefined}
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
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#f8fafc',
    marginBottom: 20
  },
  filterRow: {
    flexDirection: 'row',
    marginBottom: 12
  },
  filterInput: {
    flex: 1,
    marginRight: 12
  },
  input: {
    flex: 1,
    backgroundColor: '#111827',
    color: '#f8fafc',
    borderRadius: 12,
    padding: 14
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#111827',
    borderRadius: 16,
    padding: 16,
    marginRight: 12
  },
  summaryLabel: {
    color: '#94a3b8',
    marginBottom: 8
  },
  summaryValue: {
    color: '#f8fafc',
    fontSize: 22,
    fontWeight: '700'
  },
  exportRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16
  },
  exportButton: {
    flex: 1,
    backgroundColor: '#2563eb',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    marginRight: 8
  },
  exportButtonText: {
    color: '#fff',
    fontWeight: '600'
  },
  loader: {
    marginTop: 24
  },
  receiptItem: {
    backgroundColor: '#111827',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12
  },
  receiptVendor: {
    color: '#f8fafc',
    fontWeight: '700',
    marginBottom: 6
  },
  receiptMeta: {
    color: '#cbd5e1'
  },
  emptyText: {
    color: '#cbd5e1',
    textAlign: 'center',
    marginTop: 24
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center'
  }
});
