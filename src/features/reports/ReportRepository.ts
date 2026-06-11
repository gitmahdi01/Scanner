import { collection, getDocs, query, where, orderBy, QueryConstraint } from 'firebase/firestore';
import { firestore } from '../../services/firebase';
import { ReceiptCategory, ReceiptDocument } from '../../types/models';

const receiptsCollection = collection(firestore, 'receipts');

export const reportRepository = {
  async getReceiptsByFilters(filters: {
    schoolId?: string;
    userId?: string;
    status?: ReceiptDocument['status'];
    category?: ReceiptCategory;
    startDate?: string;
    endDate?: string;
  }): Promise<ReceiptDocument[]> {
    const constraints: QueryConstraint[] = [orderBy('createdAt', 'desc')];

    if (filters.schoolId) {
      constraints.push(where('schoolId', '==', filters.schoolId));
    }
    if (filters.userId) {
      constraints.push(where('userId', '==', filters.userId));
    }
    if (filters.status) {
      constraints.push(where('status', '==', filters.status));
    }
    if (filters.category) {
      constraints.push(where('category', '==', filters.category));
    }
    if (filters.startDate) {
      constraints.push(where('createdAt', '>=', filters.startDate));
    }
    if (filters.endDate) {
      constraints.push(where('createdAt', '<=', filters.endDate));
    }

    const receiptsQuery = query(receiptsCollection, ...constraints);
    const snapshot = await getDocs(receiptsQuery);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...(doc.data() as ReceiptDocument) }));
  }
};
