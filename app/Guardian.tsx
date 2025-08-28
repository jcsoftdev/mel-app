import { useRouter } from 'expo-router'
import { PropsWithChildren, useEffect } from 'react'
import { ActivityIndicator, View } from 'react-native'

import { useAuthStore } from '@/store/authStore'

export default function Guardian({ children }: PropsWithChildren) {
  const { isAuthenticated, isLoading } = useAuthStore()
  const router = useRouter()

  useEffect(() => {
    // Only redirect if not loading and not authenticated
    if (!isLoading && !isAuthenticated) {
      router.replace('/(auth)/login')
    }
  }, [isAuthenticated, isLoading])

  // Show loading spinner while authentication is being initialized
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#D32F2F" />
      </View>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  return children
}
