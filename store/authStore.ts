import { apiService } from '@/services/api'
import { storageService, StoredUser } from '@/services/storage'
import { create } from 'zustand'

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

        console.log('🔐 Login successful, storing credentials...', {
          userId: user.id,
        })

        // Store token and user data securely
        await storageService.saveToken(access_token)
        await storageService.saveUser(user)

        // Set token in API service
        apiService.setToken(access_token)

        console.log('✅ Login completed, updating auth state')
        set({
          isAuthenticated: true,
          user,
          isLoading: false,
          error: null,
        })

        return true
      }

      set({ error: 'Error de inicio de sesión', isLoading: false })
      return false
    } catch (error) {
      console.error('Login error:', error)
      set({
        error: 'Ocurrió un error inesperado',
        isLoading: false,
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

      // Clear all stores
      const { useRolesStore } = await import('./rolesStore')
      const { useSectionsStore } = await import('./sectionsStore')
      const { usePdfStore } = await import('./pdfStore')
      
      useRolesStore.getState().reset()
      useSectionsStore.getState().reset()
      await usePdfStore.getState().clearCache()

      set({
        isAuthenticated: false,
        user: null,
        isLoading: false,
        error: null,
      })
    } catch (error) {
      console.error('Logout error:', error)
      set({ isLoading: false })
    }
  },

  initializeAuth: async () => {
    set({ isLoading: true })

    try {
      console.log('🔄 Initializing authentication...')
      const token = await storageService.getToken()
      const user = await storageService.getUser()

      console.log('📱 Retrieved from storage:', {
        hasToken: !!token,
        hasUser: !!user,
        tokenLength: token?.length || 0,
      })

      if (token && user) {
        // Set token in API service
        apiService.setToken(token)

        console.log('🔍 Verifying token validity...')
        // Verify token is still valid by fetching profile
        const profileResponse = await apiService.getProfile()

        if (profileResponse.error) {
          console.log('❌ Token is invalid, clearing stored data')
          // Token is invalid, clear stored data
          await storageService.clearAll()
          apiService.clearToken()
          set({
            isAuthenticated: false,
            user: null,
            isLoading: false,
          })
        } else {
          console.log('✅ Token is valid, updating user data with fresh profile')
          // Token is valid, update user data with fresh profile data
          const updatedUser = profileResponse.data!
          await storageService.saveUser(updatedUser)
          
          console.log('🔍 Updated user data:', {
            userId: updatedUser.id,
            roles: updatedUser.roles,
            hasAdminRole: updatedUser.roles?.includes('admin')
          })
          
          set({
            isAuthenticated: true,
            user: updatedUser,
            isLoading: false,
          })
        }
      } else {
        console.log('ℹ️ No stored credentials found')
        set({
          isAuthenticated: false,
          user: null,
          isLoading: false,
        })
      }
    } catch (error) {
      console.error('❌ Auth initialization error:', error)
      set({
        isAuthenticated: false,
        user: null,
        isLoading: false,
      })
    }
  },

  clearError: () => {
    set({ error: null })
  },
}))
