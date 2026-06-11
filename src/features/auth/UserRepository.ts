import { collection, doc, getDoc, getDocs, query, setDoc, where } from 'firebase/firestore';
import { firestore } from '../../services/firebase';
import { UserProfile } from '../../types/models';

const usersCollection = collection(firestore, 'users');

export const userRepository = {
  async getById(userId: string): Promise<UserProfile | null> {
    const userDoc = await getDoc(doc(usersCollection, userId));
    if (!userDoc.exists()) {
      return null;
    }
    return { id: userDoc.id, ...(userDoc.data() as UserProfile) };
  },

  async listBySchool(schoolId: string): Promise<UserProfile[]> {
    const snapshot = await getDocs(query(usersCollection, where('schoolId', '==', schoolId)));
    return snapshot.docs.map((doc) => ({ id: doc.id, ...(doc.data() as UserProfile) }));
  },

  async list(): Promise<UserProfile[]> {
    const snapshot = await getDocs(usersCollection);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...(doc.data() as UserProfile) }));
  },

  async create(profile: UserProfile): Promise<void> {
    await setDoc(doc(usersCollection, profile.id), profile);
  }
};
