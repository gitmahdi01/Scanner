import { addDoc, collection, doc, getDoc, getDocs, query, updateDoc, where, orderBy } from 'firebase/firestore';
import { firestore } from '../../services/firebase';
import { ReceiptDocument, ReimbursementRecord } from '../../types/models';

const receiptsCollection = collection(firestore, 'receipts');

export const receiptRepository = {
  async getById(receiptId: string): Promise<ReceiptDocument | null> {
    const receiptDoc = await getDoc(doc(receiptsCollection, receiptId));
    if (!receiptDoc.exists()) {
      return null;
    }

    return { id: receiptDoc.id, ...(receiptDoc.data() as ReceiptDocument) };
  },

  async getAllBySchool(schoolId: string): Promise<ReceiptDocument[]> {
    const receiptsQuery = query(receiptsCollection, where('schoolId', '==', schoolId), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(receiptsQuery);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...(doc.data() as ReceiptDocument) }));
  },

  async create(receiptData: Omit<ReceiptDocument, 'id'>): Promise<string> {
    const receiptRef = await addDoc(receiptsCollection, receiptData);
    return receiptRef.id;
  },

  async updateImageUrl(receiptId: string, uploadedImageUrl: string): Promise<void> {
    await updateDoc(doc(receiptsCollection, receiptId), {
      uploadedImageUrl,
      updatedAt: new Date().toISOString()
    });
  },

  async updateStatus(receiptId: string, status: ReceiptDocument['status'], approvalRecord: ReceiptDocument['approvalHistory'][number]): Promise<void> {
    const receipt = await this.getById(receiptId);
    if (!receipt) {
      throw new Error('Receipt not found');
    }

    await updateDoc(doc(receiptsCollection, receiptId), {
      status,
      updatedAt: new Date().toISOString(),
      approvalHistory: [...receipt.approvalHistory, approvalRecord]
    });
  },

  async updateReimbursement(
    receiptId: string,
    reimbursementRecord: ReimbursementRecord,
    approvalRecord: ReceiptDocument['approvalHistory'][number]
  ): Promise<void> {
    const receipt = await this.getById(receiptId);
    if (!receipt) {
      throw new Error('Receipt not found');
    }
    await updateDoc(doc(receiptsCollection, receiptId), {
      status: 'Reimbursed',
      updatedAt: new Date().toISOString(),
      reimbursementHistory: [...receipt.reimbursementHistory, reimbursementRecord],
      approvalHistory: [...receipt.approvalHistory, approvalRecord]
    });
  },

  async addComment(receiptId: string, comment: string): Promise<void> {
    const receipt = await this.getById(receiptId);
    if (!receipt) {
      throw new Error('Receipt not found');
    }
    await updateDoc(doc(receiptsCollection, receiptId), {
      comments: [...(receipt.comments ?? []), comment],
      updatedAt: new Date().toISOString()
    });
  },

  async searchPossibleDuplicate(
    schoolId: string,
    vendor: string,
    amount: number,
    receiptNumber?: string,
    uploadDate?: string
  ): Promise<ReceiptDocument[]> {
    const duplicateQuery = query(
      receiptsCollection,
      where('schoolId', '==', schoolId),
      where('vendor', '==', vendor),
      where('amount', '==', amount)
    );

    const snapshot = await getDocs(duplicateQuery);
    return snapshot.docs
      .map((doc) => ({ id: doc.id, ...(doc.data() as ReceiptDocument) }))
      .filter((receipt) => {
        if (receiptNumber && receipt.receiptNumber && receipt.receiptNumber === receiptNumber) {
          return true;
        }
        if (uploadDate && receipt.uploadDate && receipt.uploadDate === uploadDate) {
          return true;
        }
        return !receiptNumber && !uploadDate;
      });
  }
};
