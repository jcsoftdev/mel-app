import { Redirect } from 'expo-router'
import { PropsWithChildren } from 'react'

import { useAuthStore } from '@/store/authStore'

export default function Guardian({ children }: PropsWithChildren) {
  const { isAuthenticated } = useAuthStore()

  if (!isAuthenticated) {
    return <Redirect href="/Login" />
  }

  return children
}
