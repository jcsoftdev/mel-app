import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'

const TOKEN_KEY = 'auth_token'
const USER_KEY = 'user_data'

export interface StoredUser {
  id: string
  email: string
  firstName?: string
  lastName?: string
  roles: string[]
  createdAt: string
  updatedAt: string
}

class StorageService {
  // Check if we're on web platform
  private isWeb = Platform.OS === 'web'

  // Web fallback storage methods
  private async setWebItem(key: string, value: string): Promise<void> {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, value)
        console.log('🌐 Almacenamiento web: Elemento guardado', { key, hasValue: !!value })
      } else {
        console.warn('⚠️ Almacenamiento web: localStorage no disponible')
        throw new Error('localStorage no disponible')
      }
    } catch (error) {
      console.error('❌ Almacenamiento web: Error al guardar elemento', { key, error })
      throw error
    }
  }

  private async getWebItem(key: string): Promise<string | null> {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const value = window.localStorage.getItem(key)
        console.log('🌐 Almacenamiento web: Elemento recuperado', {
          key,
          hasValue: !!value,
        })
        return value
      } else {
        console.warn('⚠️ Almacenamiento web: localStorage no disponible')
        return null
      }
    } catch (error) {
      console.error('❌ Almacenamiento web: Error al obtener elemento', { key, error })
      return null
    }
  }

  private async removeWebItem(key: string): Promise<void> {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key)
        console.log('🌐 Almacenamiento web: Elemento eliminado', { key })
      } else {
        console.warn('⚠️ Almacenamiento web: localStorage no disponible')
      }
    } catch (error) {
      console.error('❌ Almacenamiento web: Error al eliminar elemento', { key, error })
    }
  }

  // Token management
  async saveToken(token: string): Promise<void> {
    try {
      console.log('💾 Guardando token en almacenamiento...', {
        platform: this.isWeb ? 'web' : 'native',
        tokenLength: token.length,
      })
      if (this.isWeb) {
        await this.setWebItem(TOKEN_KEY, token)
      } else {
        await SecureStore.setItemAsync(TOKEN_KEY, token)
      }
      console.log('✅ Token guardado exitosamente')
    } catch (error) {
      console.error('❌ Error al guardar token:', error)
      throw new Error('Error al guardar token de autenticación')
    }
  }

  async getToken(): Promise<string | null> {
    try {
      console.log('🔍 Recuperando token del almacenamiento...', {
        platform: this.isWeb ? 'web' : 'native',
      })
      let token: string | null
      if (this.isWeb) {
        token = await this.getWebItem(TOKEN_KEY)
      } else {
        token = await SecureStore.getItemAsync(TOKEN_KEY)
      }
      console.log('📱 Token recuperado:', {
        hasToken: !!token,
        tokenLength: token?.length || 0,
      })
      return token
    } catch (error) {
      console.error('❌ Error al obtener token:', error)
      return null
    }
  }

  async removeToken(): Promise<void> {
    try {
      if (this.isWeb) {
        await this.removeWebItem(TOKEN_KEY)
      } else {
        await SecureStore.deleteItemAsync(TOKEN_KEY)
      }
    } catch (error) {
      console.error('Error al eliminar token:', error)
    }
  }

  // User data management
  async saveUser(user: StoredUser): Promise<void> {
    try {
      console.log('💾 Guardando usuario en almacenamiento...', {
        platform: this.isWeb ? 'web' : 'native',
        userId: user.id,
      })
      const userData = JSON.stringify(user)
      if (this.isWeb) {
        await this.setWebItem(USER_KEY, userData)
      } else {
        await SecureStore.setItemAsync(USER_KEY, userData)
      }
      console.log('✅ Usuario guardado exitosamente')
    } catch (error) {
      console.error('❌ Error al guardar datos de usuario:', error)
      throw new Error('Error al guardar datos de usuario')
    }
  }

  async getUser(): Promise<StoredUser | null> {
    try {
      console.log('🔍 Recuperando usuario del almacenamiento...', {
        platform: this.isWeb ? 'web' : 'native',
      })
      let userData: string | null
      if (this.isWeb) {
        userData = await this.getWebItem(USER_KEY)
      } else {
        userData = await SecureStore.getItemAsync(USER_KEY)
      }
      const user = userData ? JSON.parse(userData) : null
      console.log('👤 Usuario recuperado:', {
        hasUser: !!user,
        userId: user?.id || 'none',
      })
      return user
    } catch (error) {
      console.error('❌ Error al obtener datos de usuario:', error)
      return null
    }
  }

  async removeUser(): Promise<void> {
    try {
      if (this.isWeb) {
        await this.removeWebItem(USER_KEY)
      } else {
        await SecureStore.deleteItemAsync(USER_KEY)
      }
    } catch (error) {
      console.error('Failed to remove user data:', error)
    }
  }

  // Clear all stored data
  async clearAll(): Promise<void> {
    await Promise.all([this.removeToken(), this.removeUser()])
  }

  // Check if user is authenticated
  async isAuthenticated(): Promise<boolean> {
    const token = await this.getToken()
    return token !== null
  }
}

export const storageService = new StorageService()
