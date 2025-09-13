import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from '@react-navigation/native'
import { useFonts } from 'expo-font'
import { Slot, useRouter, useSegments } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useEffect } from 'react'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import 'react-native-reanimated'

import { useColorScheme } from '@/hooks/useColorScheme'
import { useAuthStore } from '@/store/authStore'

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync()

export default function RootLayout() {
  const colorScheme = useColorScheme()
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  })
  const { isAuthenticated, isLoading, initializeAuth } = useAuthStore()
  const segments = useSegments()
  const router = useRouter()

  // Initialize authentication on app startup
  useEffect(() => {
    initializeAuth()
  }, [])

  useEffect(() => {
    if (!loaded || isLoading) return

    // Check if the current route requires authentication
    const inAuthGroup = segments[0] === '(auth)'
    const inProtectedGroup = segments[0] === '(tabs)'

    console.log('Navigation check:', {
      isAuthenticated,
      currentSegment: segments[0],
      inAuthGroup,
      inProtectedGroup,
    })

    // Only perform navigation if not loading
    if (!isLoading) {
      if (!isAuthenticated && inProtectedGroup) {
        // Redirect to login if trying to access protected routes while not authenticated
        console.log('Redirecting to login')
        router.replace('/(auth)/login')
      } else if (isAuthenticated && inAuthGroup) {
        // Redirect to home if trying to access auth routes while authenticated
        console.log('Redirecting to protected area')
        router.replace('/(tabs)')
      }
    }
  }, [isAuthenticated, segments, loaded, isLoading])

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync()
    }
  }, [loaded])

  if (!loaded) {
    return null
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Slot />
        <StatusBar style="auto" />
      </ThemeProvider>
    </GestureHandlerRootView>
  )
}
