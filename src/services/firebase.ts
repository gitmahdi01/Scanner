import { initializeApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: 'AIzaSyAPvleqFLq1R8D2DfVqYFF7rpZpi4al3SQ',
  authDomain: 'receipts-27d1d.firebaseapp.com',
  projectId: 'receipts-27d1d',
  storageBucket: 'receipts-27d1d.firebasestorage.app',
  messagingSenderId: '999977328846',
  appId: '1:999977328846:web:92a59ecfd1b8a5bbfe309f'
};

let auth: Auth | null = null;
let firestore: Firestore | null = null;
let storage: FirebaseStorage | null = null;

try {
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  firestore = getFirestore(app);
  storage = getStorage(app);
  console.log('Firebase initialized successfully');
} catch (error) {
  console.error('Firebase initialization failed:', error);
}

export { auth, firestore, storage };
