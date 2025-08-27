import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'

const TOKEN_KEY = 'auth_token'
const USER_KEY = 'user_data'

export interface StoredUser {
  id: string
  email: string
  firstName?: string
  lastName?: string
  role: string
  createdAt: string
  updatedAt: string
}

class StorageService {
  // Check if we're on web platform
  private isWeb = Platform.OS === 'web'

  // Web fallback storage methods
  private async setWebItem(key: string, value: string): Promise<void> {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value)
    }
  }

  private async getWebItem(key: string): Promise<string | null> {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key)
    }
    return null
  }

  private async removeWebItem(key: string): Promise<void> {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key)
    }
  }

  // Token management
  async saveToken(token: string): Promise<void> {
    try {
      if (this.isWeb) {
        await this.setWebItem(TOKEN_KEY, token)
      } else {
        await SecureStore.setItemAsync(TOKEN_KEY, token)
      }
    } catch (error) {
      console.error('Failed to save token:', error)
      throw new Error('Failed to save authentication token')
    }
  }

  async getToken(): Promise<string | null> {
    try {
      if (this.isWeb) {
        return await this.getWebItem(TOKEN_KEY)
      } else {
        return await SecureStore.getItemAsync(TOKEN_KEY)
      }
    } catch (error) {
      console.error('Failed to get token:', error)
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
      const userData = JSON.stringify(user)
      if (this.isWeb) {
        await this.setWebItem(USER_KEY, userData)
      } else {
        await SecureStore.setItemAsync(USER_KEY, userData)
      }
    } catch (error) {
      console.error('Failed to save user data:', error)
      throw new Error('Failed to save user data')
    }
  }

  async getUser(): Promise<StoredUser | null> {
    try {
      let userData: string | null
      if (this.isWeb) {
        userData = await this.getWebItem(USER_KEY)
      } else {
        userData = await SecureStore.getItemAsync(USER_KEY)
      }
      return userData ? JSON.parse(userData) : null
    } catch (error) {
      console.error('Failed to get user data:', error)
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
    await Promise.all([
      this.removeToken(),
      this.removeUser()
    ])
  }

  // Check if user is authenticated
  async isAuthenticated(): Promise<boolean> {
    const token = await this.getToken()
    return token !== null
  }
}

export const storageService = new StorageService()