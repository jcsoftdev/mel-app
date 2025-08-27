import { create } from 'zustand'
import { apiService } from '@/services/api'
import { storageService, StoredUser } from '@/services/storage'

interface AuthState {
  isAuthenticated: boolean
  user: StoredUser | null
  isLoading: boolean
  error: string | null
  login: (email: string, password: string) => Promise<boolean>
  logout: () => Promise<void>
  initializeAuth: () => Promise<void>
  clearError: () => void
}

export const useAuthStore = create<AuthState>((set, get) => ({
  isAuthenticated: false,
  user: null,
  isLoading: false,
  error: null,

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null })
    
    try {
      const response = await apiService.login({ email, password })
      
      if (response.error) {
        set({ error: response.error, isLoading: false })
        return false
      }
      
      if (response.data) {
        const { access_token, user } = response.data
        
        // Store token and user data securely
        await storageService.saveToken(access_token)
        await storageService.saveUser(user)
        
        // Set token in API service
        apiService.setToken(access_token)
        
        set({ 
          isAuthenticated: true, 
          user, 
          isLoading: false, 
          error: null 
        })
        
        return true
      }
      
      set({ error: 'Login failed', isLoading: false })
      return false
    } catch (error) {
      console.error('Login error:', error)
      set({ 
        error: 'An unexpected error occurred', 
        isLoading: false 
      })
      return false
    }
  },

  logout: async () => {
    set({ isLoading: true })
    
    try {
      // Clear stored data
      await storageService.clearAll()
      
      // Clear token from API service
      apiService.clearToken()
      
      set({ 
        isAuthenticated: false, 
        user: null, 
        isLoading: false, 
        error: null 
      })
    } catch (error) {
      console.error('Logout error:', error)
      set({ isLoading: false })
    }
  },

  initializeAuth: async () => {
    set({ isLoading: true })
    
    try {
      const token = await storageService.getToken()
      const user = await storageService.getUser()
      
      if (token && user) {
        // Set token in API service
        apiService.setToken(token)
        
        // Verify token is still valid by fetching profile
        const profileResponse = await apiService.getProfile()
        
        if (profileResponse.error) {
          // Token is invalid, clear stored data
          await storageService.clearAll()
          apiService.clearToken()
          set({ 
            isAuthenticated: false, 
            user: null, 
            isLoading: false 
          })
        } else {
          // Token is valid
          set({ 
            isAuthenticated: true, 
            user, 
            isLoading: false 
          })
        }
      } else {
        set({ 
          isAuthenticated: false, 
          user: null, 
          isLoading: false 
        })
      }
    } catch (error) {
      console.error('Auth initialization error:', error)
      set({ 
        isAuthenticated: false, 
        user: null, 
        isLoading: false 
      })
    }
  },

  clearError: () => {
    set({ error: null })
  },
}))
