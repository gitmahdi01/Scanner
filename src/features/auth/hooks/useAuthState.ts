import { useEffect, useState } from 'react';
import { AuthState } from '../../../types/authTypes';
import { auth } from '../../../services/firebase';
import { onAuthStateChanged } from 'firebase/auth';

const initialState: AuthState = {
  initialized: false,
  isAuthenticated: false,
  userId: null,
  userRole: null
};

export function useAuthState() {
  const [state, setState] = useState<AuthState>(initialState);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setState({
        initialized: true,
        isAuthenticated: Boolean(user),
        userId: user?.uid ?? null,
        userRole: null
      });
    });

    return unsubscribe;
  }, []);

  return state;
}
