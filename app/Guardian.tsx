import { useRouter } from 'expo-router'
import { PropsWithChildren, useEffect } from 'react'

import { useAuthStore } from '@/store/authStore'

export default function Guardian({ children }: PropsWithChildren) {
  const { isAuthenticated } = useAuthStore()
  const router = useRouter()

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/(auth)/login')
    }
  }, [isAuthenticated])

  if (!isAuthenticated) {
    return null
  }

  return children
}
