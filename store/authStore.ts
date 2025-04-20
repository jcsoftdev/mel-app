import { create } from 'zustand'

interface AuthState {
  isAuthenticated: boolean
  role: string | null
  login: (role: string) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  role: null,
  login: (role: string) => set({ isAuthenticated: true, role }),
  logout: () => set({ isAuthenticated: false, role: null }),
}))
