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
        console.log('🌐 Web storage: Item saved', { key, hasValue: !!value })
      } else {
        console.warn('⚠️ Web storage: localStorage not available')
        throw new Error('localStorage not available')
      }
    } catch (error) {
      console.error('❌ Web storage: Failed to save item', { key, error })
      throw error
    }
  }

  private async getWebItem(key: string): Promise<string | null> {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const value = window.localStorage.getItem(key)
        console.log('🌐 Web storage: Item retrieved', {
          key,
          hasValue: !!value,
        })
        return value
      } else {
        console.warn('⚠️ Web storage: localStorage not available')
        return null
      }
    } catch (error) {
      console.error('❌ Web storage: Failed to get item', { key, error })
      return null
    }
  }

  private async removeWebItem(key: string): Promise<void> {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key)
        console.log('🌐 Web storage: Item removed', { key })
      } else {
        console.warn('⚠️ Web storage: localStorage not available')
      }
    } catch (error) {
      console.error('❌ Web storage: Failed to remove item', { key, error })
    }
  }

  // Token management
  async saveToken(token: string): Promise<void> {
    try {
      console.log('💾 Saving token to storage...', {
        platform: this.isWeb ? 'web' : 'native',
        tokenLength: token.length,
      })
      if (this.isWeb) {
        await this.setWebItem(TOKEN_KEY, token)
      } else {
        await SecureStore.setItemAsync(TOKEN_KEY, token)
      }
      console.log('✅ Token saved successfully')
    } catch (error) {
      console.error('❌ Failed to save token:', error)
      throw new Error('Failed to save authentication token')
    }
  }

  async getToken(): Promise<string | null> {
    try {
      console.log('🔍 Retrieving token from storage...', {
        platform: this.isWeb ? 'web' : 'native',
      })
      let token: string | null
      if (this.isWeb) {
        token = await this.getWebItem(TOKEN_KEY)
      } else {
        token = await SecureStore.getItemAsync(TOKEN_KEY)
      }
      console.log('📱 Token retrieved:', {
        hasToken: !!token,
        tokenLength: token?.length || 0,
      })
      return token
    } catch (error) {
      console.error('❌ Failed to get token:', error)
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
      console.error('Failed to remove token:', error)
    }
  }

  // User data management
  async saveUser(user: StoredUser): Promise<void> {
    try {
      console.log('💾 Saving user to storage...', {
        platform: this.isWeb ? 'web' : 'native',
        userId: user.id,
      })
      const userData = JSON.stringify(user)
      if (this.isWeb) {
        await this.setWebItem(USER_KEY, userData)
      } else {
        await SecureStore.setItemAsync(USER_KEY, userData)
      }
      console.log('✅ User saved successfully')
    } catch (error) {
      console.error('❌ Failed to save user data:', error)
      throw new Error('Failed to save user data')
    }
  }

  async getUser(): Promise<StoredUser | null> {
    try {
      console.log('🔍 Retrieving user from storage...', {
        platform: this.isWeb ? 'web' : 'native',
      })
      let userData: string | null
      if (this.isWeb) {
        userData = await this.getWebItem(USER_KEY)
      } else {
        userData = await SecureStore.getItemAsync(USER_KEY)
      }
      const user = userData ? JSON.parse(userData) : null
      console.log('👤 User retrieved:', {
        hasUser: !!user,
        userId: user?.id || 'none',
      })
      return user
    } catch (error) {
      console.error('❌ Failed to get user data:', error)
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
