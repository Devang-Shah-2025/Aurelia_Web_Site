import { create } from 'zustand';
import { persist, subscribeWithSelector } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

interface User {
  id: string;
  email: string;
  name?: string;
  phone?: string;
  role: 'CUSTOMER' | 'STAFF' | 'ADMIN' | 'SUPER_ADMIN';
  image?: string;
  loyaltyTier?: string;
  loyaltyPoints?: number;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
  updateUser: (data: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()(
  subscribeWithSelector(
    immer(
      persist(
        (set) => ({
          user: null,
          isAuthenticated: false,
          isLoading: true,

          setUser: (user) => set({ user, isAuthenticated: !!user, isLoading: false }),
          setLoading: (isLoading) => set({ isLoading }),
          logout: () => set({ user: null, isAuthenticated: false }),
          updateUser: (data) => set((state) => {
            if (state.user) Object.assign(state.user, data);
          }),
        }),
        {
          name: 'aurelia-auth',
          partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
        }
      )
    )
  )
);