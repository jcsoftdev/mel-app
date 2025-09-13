import { Ionicons } from '@expo/vector-icons'
import { BlurView } from 'expo-blur'
import { Tabs, useRouter } from 'expo-router'
import React from 'react'
import { Platform, StyleSheet, TouchableOpacity, View } from 'react-native'

import { useThemeColor } from '@/hooks/useThemeColor'
import { useAuthStore } from '@/store/authStore'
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
  const { user, logout } = useAuthStore()
  const background = useThemeColor({}, 'background')
  const textColor = useThemeColor({}, 'text')
  const tintColor = useThemeColor({}, 'tint')
  const tabBarBackground = useThemeColor(
    { light: 'background', dark: 'background' },
    'primaryLight'
  )

  const isAdmin = React.useMemo(() => {
    if (!user || !user.roles || !Array.isArray(user.roles)) {
      console.log('🔍 Tab Layout Debug - No valid user or roles:', {
        hasUser: !!user,
        userRoles: user?.roles,
        isArray: Array.isArray(user?.roles),
      })
      return false
    }

    const hasAdminRole = user.roles.includes('admin')
    console.log('🔍 Tab Layout Debug - isAdmin calculation:', {
      userId: user.id,
      userRoles: user.roles,
      hasAdminRole,
      rolesType: typeof user.roles,
      timestamp: new Date().toISOString(),
    })
    return hasAdminRole
  }, [user?.id, user?.roles])

  const handleLogout = async () => {
    await logout()
    router.replace('/(auth)/login')
  }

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
        headerRight: () => (
          <TouchableOpacity
            onPress={handleLogout}
            style={{
              marginRight: Platform.OS === 'ios' ? 8 : 16,
              padding: 8,
              borderRadius: 20,
              backgroundColor: 'rgba(211, 47, 47, 0.1)',
            }}
          >
            <Ionicons name="log-out-outline" size={24} color="#D32F2F" />
          </TouchableOpacity>
        ),
        tabBarStyle: {
          backgroundColor:
            Platform.OS === 'ios' ? 'transparent' : tabBarBackground,
          // position: Platform.OS === 'ios' ? 'absolute' : undefined,
          borderTopWidth: 0,
          elevation: Platform.OS === 'android' ? 0 : undefined,
          shadowOpacity: Platform.OS === 'ios' ? 0.1 : undefined,
          shadowRadius: Platform.OS === 'ios' ? 4 : undefined,
          shadowOffset:
            Platform.OS === 'ios' ? { width: 0, height: -2 } : undefined,
          paddingVertical: Platform.OS === 'android' ? 6 : undefined,
          marginTop: Platform.OS === 'android' ? 0 : undefined,
        },
        tabBarActiveTintColor: tintColor,
        tabBarInactiveTintColor:
          Platform.OS === 'android' ? '#9CA3AF' : undefined,
        tabBarBackground:
          Platform.OS === 'ios'
            ? () => <TabBarBackground backgroundColor={tabBarBackground} />
            : undefined,
      })}
    >
      <Tabs.Screen
        name="index"
        options={({ route }) => ({
          title: (route.params as RouteParams | undefined)?.title || 'Inicio',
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
        name="submissions"
        options={{
          title: 'Entregas',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'document-text' : 'document-text-outline'}
              size={28}
              color={color}
            />
          ),
        }}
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
          tabBarButton: isAdmin ? undefined : () => null,
          tabBarItemStyle: { display: isAdmin ? 'flex' : 'none' },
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
            title:
              (params as { title?: string } | undefined)?.title || 'PDF Viewer',
            href: null,
            headerShown: !isFullScreen,
            tabBarItemStyle: { display: 'none' },
            tabBarButton: () => null,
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

      <Tabs.Screen
        name="forms"
        options={({ route }) => {
          const params = route.params as {
            title?: string
            formId?: string
          }
          return {
            title:
              (params as { title?: string } | undefined)?.title || 'Formulario',
            href: null,
            headerShown: true,
            tabBarItemStyle: { display: 'none' },
            tabBarButton: () => null,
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

      <Tabs.Screen
        name="google-forms"
        options={({ route }) => {
          const params = route.params as {
            title?: string
            formUrl?: string
          }
          return {
            title:
              (params as { title?: string } | undefined)?.title ||
              'Google Forms',
            href: null,
            headerShown: false,
            tabBarItemStyle: { display: 'none' },
            tabBarButton: () => null,
            unmountOnBlur: true,
          }
        }}
      />
    </Tabs>
  )
}
