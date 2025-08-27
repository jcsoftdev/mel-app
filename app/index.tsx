import { useAuthStore } from '@/store/authStore'
import { Redirect } from 'expo-router'

export default function Page() {
  const { isAuthenticated } = useAuthStore()

  // Use Redirect component instead of programmatic navigation
  return <Redirect href={isAuthenticated ? '/(tabs)' : '/(auth)/login'} />
}
