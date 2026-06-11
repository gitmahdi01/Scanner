import { collection, getDocs } from 'firebase/firestore';
import { firestore } from '../../services/firebase';
import { SchoolRecord } from '../../types/models';

const schoolsCollection = collection(firestore, 'schools');

export const schoolRepository = {
  async list(): Promise<SchoolRecord[]> {
    const snapshot = await getDocs(schoolsCollection);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...(doc.data() as SchoolRecord)
    }));
  }
};
