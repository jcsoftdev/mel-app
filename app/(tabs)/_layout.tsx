import { Ionicons } from '@expo/vector-icons'
import { BlurView } from 'expo-blur'
import { Tabs, useRouter } from 'expo-router'
import React from 'react'
import { Platform, StyleSheet, TouchableOpacity, View } from 'react-native'

import { useThemeColor } from '@/hooks/useThemeColor'
import { useSectionsStore } from '@/store/sectionsStore'

interface RouteParams {
  title?: string
  sectionId?: string
  path?: string
  isFullScreen?: string
}

interface RouteType {
  params?: RouteParams
  name?: string
}

const TabBarBackground = ({ backgroundColor }: { backgroundColor: string }) => {
  if (Platform.OS === 'ios') {
    return (
      <BlurView tint="dark" intensity={100} style={StyleSheet.absoluteFill} />
    )
  }

  return <View style={[StyleSheet.absoluteFill, { backgroundColor }]} />
}

export default function TabLayout() {
  const router = useRouter()
  const { findSectionById } = useSectionsStore()
  const tintColor = useThemeColor({}, 'tint')
  const textColor = useThemeColor({}, 'text')
  const background = useThemeColor({}, 'background')
  const tabBarBackground = useThemeColor(
    { light: 'background', dark: 'background' },
    'primaryLight'
  )

  const handleBack = (route: RouteType) => {
    const isPdfViewer = route.name === 'pdf-viewer'

    if (isPdfViewer) {
      // For PDF viewer, just go back once
      router.back()
      return
    }

    const path = route.params?.path ? JSON.parse(route.params.path) : []
    if (path.length > 1) {
      // If we have a path with more than one item, go to parent section
      const parentSectionId = path[path.length - 2]
      const parentSection = findSectionById(parentSectionId)
      router.push({
        pathname: '/(tabs)',
        params: {
          sectionId: parentSectionId,
          title: parentSection?.name,
          path: JSON.stringify(path.slice(0, -1)),
        },
      })
    } else if (path.length === 1) {
      // If we're one level deep, go back to root
      router.push({
        pathname: '/(tabs)',
        params: {
          path: JSON.stringify([]),
        },
      })
    } else {
      // If we're at root level, go back
      router.back()
    }
  }

  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerStyle: {
          backgroundColor: background,
        },
        headerTitleStyle: {
          color: textColor,
        },
        headerLeft: () => {
          const params = route.params as RouteParams | undefined
          const path = params?.path ? JSON.parse(params.path) : []
          return path.length > 0 ? (
            <TouchableOpacity
              onPress={() => handleBack({ params })}
              style={{ marginLeft: Platform.OS === 'ios' ? 8 : 16 }}
            >
              <Ionicons name="arrow-back" size={24} color={textColor} />
            </TouchableOpacity>
          ) : null
        },
        tabBarStyle: {
          backgroundColor: 'transparent',
          position: 'absolute',
          borderTopWidth: 0,
          elevation: 0,
        },
        tabBarBackground: () => (
          <TabBarBackground backgroundColor={tabBarBackground} />
        ),
      })}
    >
      <Tabs.Screen
        name="index"
        options={({ route }) => ({
          // @ts-expect-error - params are properly typed at runtime
          title: route.params?.title || 'IMPLEMENTACIÓN ISO 45001',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'home' : 'home-outline'}
              size={28}
              color={color}
            />
          ),
        })}
      />

      <Tabs.Screen
        name="admin"
        options={{
          title: 'Admin',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'settings' : 'settings-outline'}
              size={28}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="pdf-viewer"
        options={({ route }) => {
          const params = route.params as {
            isFullScreen?: string
            title?: string
            path?: string
            folderId?: string
          }
          const isFullScreen = params?.isFullScreen === 'true'
          return {
            title: params?.title || 'PDF Viewer',
            href: null,
            headerShown: !isFullScreen,
            tabBarStyle: {
              display: 'none',
            },
            headerLeft: () => (
              <TouchableOpacity
                onPress={() => handleBack(route)}
                style={{ marginLeft: Platform.OS === 'ios' ? 8 : 16 }}
              >
                <Ionicons name="arrow-back" size={24} color={tintColor} />
              </TouchableOpacity>
            ),
            unmountOnBlur: true,
          }
        }}
      />
    </Tabs>
  )
}
