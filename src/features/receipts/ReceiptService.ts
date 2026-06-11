import Constants from 'expo-constants';
import * as FileSystem from 'expo-file-system';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { storage } from '../../services/firebase';

interface OcrResult {
  text: string;
  confidence: number;
}

interface ParsedReceiptFields {
  vendor?: string;
  amount?: number;
  date?: string;
  receiptNumber?: string;
}

const extra = Constants.expoConfig?.extra ?? {};
const VISION_API_KEY =
  extra.GOOGLE_CLOUD_VISION_API_KEY ??
  process.env.EXPO_GOOGLE_CLOUD_VISION_API_KEY ??
  process.env.GOOGLE_CLOUD_VISION_API_KEY ??
  '';

export const receiptService = {
  async uploadImage(imageUri: string, schoolId: string, receiptId: string): Promise<string> {
    const response = await fetch(imageUri);
    const blob = await response.blob();
    const storageRef = ref(storage, `receipts/${schoolId}/${receiptId}/original.jpg`);
    await uploadBytes(storageRef, blob);
    return getDownloadURL(storageRef);
  },

  async extractTextFromImage(imageUri: string): Promise<OcrResult> {
    if (!VISION_API_KEY) {
      return { text: '', confidence: 0 };
    }

    const base64 = await FileSystem.readAsStringAsync(imageUri, {
      encoding: FileSystem.EncodingType.Base64
    });

    const response = await fetch(
      `https://vision.googleapis.com/v1/images:annotate?key=${VISION_API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          requests: [
            {
              image: { content: base64 },
              features: [{ type: 'TEXT_DETECTION', maxResults: 1 }]
            }
          ]
        })
      }
    );

    if (!response.ok) {
      throw new Error('OCR service failed to respond');
    }

    const result = await response.json();
    const annotation = result?.responses?.[0]?.fullTextAnnotation;

    return {
      text: annotation?.text ?? '',
      confidence: annotation?.pages?.[0]?.confidence ?? 0
    };
  },

  parseReceiptFields(ocrText: string): ParsedReceiptFields {
    const lines = ocrText.split(/\r?\n/).map((line: string) => line.trim()).filter(Boolean);
    const vendor = lines[0] || undefined;

    const amountMatch = ocrText.match(/(?:total|amount|balance)[:\s]*\$?([0-9]+(?:\.[0-9]{2})?)/i);
    const dateMatch = ocrText.match(/(\d{4}[\/\-]\d{2}[\/\-]\d{2}|\d{2}[\/\-]\d{2}[\/\-]\d{4})/);
    const receiptNumberMatch = ocrText.match(/(?:receipt\s*#|invoice\s*#|ref\s*#|no\.|number)\s*[:#]?\s*(\w+)/i);

    return {
      vendor,
      amount: amountMatch ? Number(amountMatch[1]) : undefined,
      date: dateMatch ? dateMatch[0] : undefined,
      receiptNumber: receiptNumberMatch ? receiptNumberMatch[1] : undefined
    };
  }
};
