import { collection, doc, getDoc } from 'firebase/firestore';
import { firestore } from '../../services/firebase';
import { SchoolRecord } from '../../types/models';

const schoolsCollection = collection(firestore, 'schools');

export const organizationRepository = {
  async getSchoolById(schoolId: string): Promise<SchoolRecord | null> {
    const docRef = doc(schoolsCollection, schoolId);
    const schoolSnapshot = await getDoc(docRef);
    if (!schoolSnapshot.exists()) {
      return null;
    }
    return { id: schoolSnapshot.id, ...(schoolSnapshot.data() as SchoolRecord) };
  }
};
