import { Ionicons } from '@expo/vector-icons'
import { Tabs, useRouter } from 'expo-router'
import React from 'react'
import { Platform, TouchableOpacity } from 'react-native'

import { HapticTab } from '@/components/HapticTab'
import TabBarBackground from '@/components/ui/TabBarBackground'
import { Colors } from '@/constants/Colors'
import { useColorScheme } from '@/hooks/useColorScheme'
import { useRootDirectory } from '@/hooks/useRootDirectory'

interface ExploreParams {
  title?: string
  folderId?: string
}

export default function TabLayout() {
  const colorScheme = useColorScheme()
  const { data } = useRootDirectory()
  const tintColor = Colors[colorScheme ?? 'light'].tint
  const router = useRouter()

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        headerShown: true,
        tabBarButton: HapticTab,
        tabBarBackground: TabBarBackground,
        tabBarStyle: Platform.select({
          ios: {
            // Use a transparent background on iOS to show the blur effect
            position: 'absolute',
          },
          default: {},
        }),
        headerStyle: {
          backgroundColor: '#FFFFFF',
        },
        headerTitleStyle: {
          color: '#D32F2F',
          fontSize: 20,
          fontWeight: '600',
        },
        headerShadowVisible: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: data?.name || 'IMPLEMENTACIÓN ISO 45001',
          tabBarStyle: {
            display: 'none',
          },
          headerLeft: () => (
            <TouchableOpacity
              onPress={() => router.back()}
              style={{ marginLeft: 16 }}
            >
              <Ionicons name="arrow-back" size={24} color="#D32F2F" />
            </TouchableOpacity>
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={({ route }) => ({
          // @ts-expect-error - params are properly typed at runtime
          title: route.params?.title || data?.name || 'Explore',
          tabBarStyle: {
            display: 'none',
          },
          headerLeft: () => (
            <TouchableOpacity
              onPress={() => router.back()}
              style={{ marginLeft: 16 }}
            >
              <Ionicons name="arrow-back" size={24} color="#D32F2F" />
            </TouchableOpacity>
          ),
        })}
      />
      <Tabs.Screen
        name="pdf-viewer"
        options={({ route }) => {
          const params = route.params as { isFullScreen?: string }
          const isFullScreen = params?.isFullScreen === 'true'
          return {
            title: 'PDF Viewer',
            href: null,
            headerShown: !isFullScreen,
            tabBarStyle: {
              display: 'none',
            },
            headerLeft: () => (
              <TouchableOpacity
                onPress={() => router.back()}
                style={{ marginLeft: 16 }}
              >
                <Ionicons name="arrow-back" size={24} color="#D32F2F" />
              </TouchableOpacity>
            ),
            unmountOnBlur: true,
          }
        }}
      />
    </Tabs>
  )
}
