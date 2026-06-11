export interface AuthState {
  initialized: boolean;
  isAuthenticated: boolean;
  userId: string | null;
  userRole: 'user' | 'admin' | 'owner' | null;
}
