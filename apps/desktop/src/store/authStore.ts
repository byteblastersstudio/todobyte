import { create } from "zustand";

// Phase 2 placeholder: will hold authenticated user when backend sync is added
interface AuthState {
  userId: string | null;
  isAuthenticated: boolean;
  // setUser: (user: User) => void;  // uncomment when auth is added
  // clearUser: () => void;
}

export const useAuthStore = create<AuthState>()(() => ({
  userId: null,
  isAuthenticated: false,
}));
