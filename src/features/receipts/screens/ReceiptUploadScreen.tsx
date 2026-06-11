import React, { useEffect, useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { useAuth } from '../../auth/AuthContext';
import { ReceiptDocument, ReceiptCategory } from '../../../types/models';
import { receiptRepository } from '../ReceiptRepository';
import { receiptService } from '../ReceiptService';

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

export function ReceiptUploadScreen() {
  const navigation = useNavigation();
  const { userProfile } = useAuth();
  const isFocused = useIsFocused();

  const [imageUri, setImageUri] = useState<string>('');
  const [vendor, setVendor] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('');
  const [receiptNumber, setReceiptNumber] = useState('');
  const [category, setCategory] = useState<ReceiptCategory>('Other');
  const [ocrText, setOcrText] = useState('');
  const [ocrConfidence, setOcrConfidence] = useState(0);
  const [loading, setLoading] = useState(false);
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);

  useEffect(() => {
    if (isFocused) {
      setDuplicateWarning(null);
    }
  }, [isFocused]);

  const requestImagePermission = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Photo library access is required to upload receipts.');
    }
  };

  const pickImage = async () => {
    await requestImagePermission();
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7
    });

    if (!result.canceled && result.assets.length > 0) {
      const uri = result.assets[0].uri;
      setImageUri(uri);
      await performOcr(uri);
    }
  };

  const performOcr = async (uri: string) => {
    try {
      const { text, confidence } = await receiptService.extractTextFromImage(uri);
      setOcrText(text);
      setOcrConfidence(confidence * 100);
      const parsed = receiptService.parseReceiptFields(text);
      if (parsed.vendor) setVendor(parsed.vendor);
      if (parsed.amount) setAmount(parsed.amount.toFixed(2));
      if (parsed.date) setDate(parsed.date);
      if (parsed.receiptNumber) setReceiptNumber(parsed.receiptNumber);
    } catch (error) {
      Alert.alert('OCR failed', (error as Error).message);
    }
  };

  const handlePossibleDuplicates = async () => {
    if (!userProfile) return [];
    const duplicates = await receiptRepository.searchPossibleDuplicate(vendor, Number(amount), receiptNumber, date);
    if (duplicates.length > 0) {
      setDuplicateWarning('This receipt may already have been submitted.');
    }
    return duplicates;
  };

  const handleSubmit = async () => {
    if (!userProfile) {
      Alert.alert('Authentication required', 'You must be signed in to submit receipts.');
      return;
    }

    if (!imageUri || !vendor || !amount || isNaN(Number(amount))) {
      Alert.alert('Missing information', 'Please upload an image and enter vendor and amount details.');
      return;
    }

    setLoading(true);

    try {
      const pendingDuplicates = await handlePossibleDuplicates();
      if (pendingDuplicates.length > 0) {
        const confirmed = await new Promise<boolean>((resolve) => {
          Alert.alert(
            'Possible duplicate detected',
            'This receipt may already have been submitted. Do you want to continue anyway?',
            [
              { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
              { text: 'Continue', onPress: () => resolve(true) }
            ]
          );
        });

        if (!confirmed) {
          setLoading(false);
          return;
        }
      }

      const receiptData: Omit<ReceiptDocument, 'id'> = {
        schoolId: userProfile.schoolId,
        userId: userProfile.id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        vendor,
        amount: Number(amount),
        receiptNumber: receiptNumber || undefined,
        uploadDate: date || new Date().toISOString(),
        category,
        status: 'Submitted',
        uploadedImageUrl: '',
        ocrText,
        ocrConfidence,
        correctedData: {
          vendor,
          amount: Number(amount),
          date,
          category
        },
        approvalHistory: [
          {
            id: `${Date.now()}-submitted`,
            action: 'Submitted',
            userId: userProfile.id,
            userName: userProfile.displayName,
            role: userProfile.role,
            comment: 'Receipt uploaded and submitted for approval.',
            timestamp: new Date().toISOString()
          }
        ],
        reimbursementHistory: [],
        comments: []
      };

      const receiptId = await receiptRepository.create(receiptData);
      const uploadedImageUrl = await receiptService.uploadImage(imageUri, userProfile.schoolId, receiptId);
      await receiptRepository.updateImageUrl(receiptId, uploadedImageUrl);

      Alert.alert('Success', 'Receipt uploaded successfully.');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Upload failed', (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Upload Receipt</Text>
      <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.imagePreview} />
        ) : (
          <Text style={styles.imagePickerText}>Choose Receipt Image</Text>
        )}
      </TouchableOpacity>
      {duplicateWarning ? <Text style={styles.warningText}>{duplicateWarning}</Text> : null}
      <TextInput
        style={styles.input}
        placeholder="Vendor"
        placeholderTextColor="#94a3b8"
        value={vendor}
        onChangeText={setVendor}
      />
      <TextInput
        style={styles.input}
        placeholder="Amount"
        placeholderTextColor="#94a3b8"
        keyboardType="decimal-pad"
        value={amount}
        onChangeText={setAmount}
      />
      <TextInput
        style={styles.input}
        placeholder="Date"
        placeholderTextColor="#94a3b8"
        value={date}
        onChangeText={setDate}
      />
      <TextInput
        style={styles.input}
        placeholder="Receipt number"
        placeholderTextColor="#94a3b8"
        value={receiptNumber}
        onChangeText={setReceiptNumber}
      />
      <Text style={styles.label}>Category</Text>
      <View style={styles.categoryRow}>
        {categories.map((item) => (
          <TouchableOpacity
            key={item}
            style={[styles.categoryPill, category === item ? styles.categorySelected : styles.categoryUnselected]}
            onPress={() => setCategory(item)}
          >
            <Text style={category === item ? styles.categoryTextSelected : styles.categoryTextUnselected}>{item}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={styles.label}>OCR Confidence: {ocrConfidence.toFixed(0)}%</Text>
      <Text style={styles.sectionHeader}>Extracted Text</Text>
      <Text style={styles.ocrText}>{ocrText || 'No OCR data available yet.'}</Text>
      <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={loading}>
        <Text style={styles.submitButtonText}>{loading ? 'Submitting…' : 'Submit Receipt'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: '#0f172a'
  },
  title: {
    color: '#f8fafc',
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 20
  },
  imagePicker: {
    height: 220,
    borderRadius: 16,
    backgroundColor: '#1f2937',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16
  },
  imagePickerText: {
    color: '#94a3b8'
  },
  imagePreview: {
    width: '100%',
    height: '100%',
    borderRadius: 16
  },
  warningText: {
    color: '#fbbf24',
    marginBottom: 12
  },
  input: {
    backgroundColor: '#111827',
    color: '#f8fafc',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12
  },
  label: {
    color: '#e2e8f0',
    marginBottom: 8,
    marginTop: 12
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16
  },
  categoryPill: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 999,
    marginRight: 10,
    marginBottom: 10
  },
  categorySelected: {
    backgroundColor: '#2563eb'
  },
  categoryUnselected: {
    backgroundColor: '#1f2937'
  },
  categoryTextSelected: {
    color: '#fff'
  },
  categoryTextUnselected: {
    color: '#cbd5e1'
  },
  sectionHeader: {
    color: '#f8fafc',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8
  },
  ocrText: {
    color: '#cbd5e1',
    backgroundColor: '#111827',
    borderRadius: 12,
    padding: 14,
    minHeight: 120,
    marginBottom: 24
  },
  submitButton: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    marginBottom: 32
  },
  submitButtonText: {
    color: '#fff',
    fontWeight: '600'
  }
});
