import React, { createContext, useContext, useEffect, useState } from 'react';
import { UserCredential } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../../services/firebase';
import { authRepository } from './AuthRepository';
import { userRepository } from './UserRepository';
import { SchoolRecord, UserProfile } from '../../types/models';
import { schoolRepository } from './SchoolRepository';

interface AuthContextValue {
  initialized: boolean;
  isAuthenticated: boolean;
  userId: string | null;
  userRole: 'user' | 'admin' | 'owner' | null;
  userProfile: UserProfile | null;
  schools: SchoolRecord[];
  signIn: (email: string, password: string) => Promise<UserCredential>;
  signUp: (email: string, password: string, displayName: string, schoolId: string) => Promise<UserCredential>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const initialState: AuthContextValue = {
  initialized: false,
  isAuthenticated: false,
  userId: null,
  userRole: null,
  userProfile: null,
  schools: [],
  signIn: async () => Promise.reject(new Error('Auth not initialized')),
  signUp: async () => Promise.reject(new Error('Auth not initialized')),
  signOut: async () => Promise.reject(new Error('Auth not initialized'))
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [initialized, setInitialized] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<AuthContextValue['userRole']>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [schools, setSchools] = useState<SchoolRecord[]>([]);

  useEffect(() => {
    try {
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        if (!firebaseUser) {
          setUserId(null);
          setUserRole(null);
          setUserProfile(null);
          setInitialized(true);
          return;
        }

        const profile = await userRepository.getById(firebaseUser.uid);
        if (profile) {
          setUserId(firebaseUser.uid);
          setUserRole(profile.role);
          setUserProfile(profile);
        }
        setInitialized(true);
      });

      return () => unsubscribe();
    } catch (error) {
      console.error('Firebase initialization error:', error);
      // Allow app to render even if Firebase fails
      setInitialized(true);
    }
  }, []);

  useEffect(() => {
    async function loadSchools() {
      try {
        const list = await schoolRepository.list();
        setSchools(list);
      } catch (error) {
        console.error('Failed to load schools:', error);
        setSchools([]);
      }
    }

    loadSchools();
  }, []);

  const signIn = async (email: string, password: string) => {
    return authRepository.signIn(email, password);
  };

  const signUp = async (email: string, password: string, displayName: string, schoolId: string) => {
    const credential = await authRepository.signUp(email, password);
    const newProfile: UserProfile = {
      id: credential.user.uid,
      email,
      displayName,
      schoolId,
      role: 'user',
      notificationPreferences: {
        receiptApproved: true,
        receiptRejected: true,
        reimbursementPaid: true,
        newReceiptSubmitted: true
      }
    };

    await userRepository.create(newProfile);
    setUserId(newProfile.id);
    setUserRole(newProfile.role);
    setUserProfile(newProfile);

    return credential;
  };

  const signOut = async () => {
    await authRepository.signOut();
    setUserId(null);
    setUserRole(null);
    setUserProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        initialized,
        isAuthenticated: Boolean(userId),
        userId,
        userRole,
        userProfile,
        schools,
        signIn,
        signUp,
        signOut
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
