import { DirectoryList } from '@/components/DirectoryList'
import { ThemedText } from '@/components/ThemedText'
import { ThemedView } from '@/components/ThemedView'
import { useRootDirectory } from '@/hooks/useRootDirectory'
import { useThemeColor } from '@/hooks/useThemeColor'
import { GoogleDriveDirectoryDto } from '@/types/googleDrive'
import { Route } from '@react-navigation/native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import { ActivityIndicator, StyleSheet } from 'react-native'

export default function HomeScreen() {
  const router = useRouter()
  const { folderId } = useLocalSearchParams<{
    folderId: string
  }>()
  const { data, loading, error } = useRootDirectory()
  const [currentFolder, setCurrentFolder] = useState<typeof data | null>(null)
  const [navigationPath, setNavigationPath] = useState<string[]>([])
  const tintColor = useThemeColor({}, 'tint')
  const textColor = useThemeColor({}, 'text')
  const background = useThemeColor({}, 'background')

  useEffect(() => {
    if (data) {
      if (!folderId) {
        setCurrentFolder(data)
        setNavigationPath([])
      } else {
        const findFolder = (
          items: typeof data.children,
          targetId: string,
          path: string[] = []
        ): { folder: typeof data | null; path: string[] } => {
          if (!items) return { folder: null, path: [] }
          for (const item of items) {
            if (item.id === targetId) {
              return { folder: item, path: [...path, item.id] }
            }
            if (item.children) {
              const found = findFolder(item.children, targetId, [
                ...path,
                item.id,
              ])
              if (found.folder) return found
            }
          }
          return { folder: null, path: [] }
        }

        const { folder, path } = findFolder(data.children, folderId)
        setCurrentFolder(folder || data)
        setNavigationPath(path)
      }
    }
  }, [data, folderId])

  const handleFolderPress = (item: GoogleDriveDirectoryDto) => {
    if (item.mimeType === 'application/vnd.google-apps.folder') {
      const newPath = [...navigationPath, item.id]
      router.push({
        pathname: '/(tabs)',
        params: {
          folderId: item.id,
          title: item.name,
          path: JSON.stringify(newPath),
        },
      })
    } else if (item.mimeType === 'application/pdf') {
      router.push({
        pathname: '/(tabs)/pdf-viewer',
        params: {
          fileId: item.id,
          title: item.name,
          folderId: folderId,
          path: JSON.stringify(navigationPath),
        },
      })
    }
  }

  const handleBack = () => {
    if (navigationPath.length > 1) {
      const parentFolderId = navigationPath[navigationPath.length - 2]
      const parentFolder = findFolderById(data?.children || [], parentFolderId)
      router.push({
        pathname: '/(tabs)',
        params: {
          folderId: parentFolderId,
          title: parentFolder?.name,
          path: JSON.stringify(navigationPath.slice(0, -1)),
        },
      })
    } else {
      router.back()
    }
  }

  const findFolderById = (
    items: GoogleDriveDirectoryDto[],
    targetId: string
  ): GoogleDriveDirectoryDto | null => {
    for (const item of items) {
      if (item.id === targetId) {
        return item
      }
      if (item.children) {
        const found = findFolderById(item.children, targetId)
        if (found) return found
      }
    }
    return null
  }

  if (loading) {
    return (
      <ThemedView style={[styles.container, { backgroundColor: background }]}>
        <ActivityIndicator size="large" color={tintColor} />
      </ThemedView>
    )
  }

  if (error) {
    return (
      <ThemedView style={[styles.container, { backgroundColor: background }]}>
        <ThemedText style={{ color: textColor }}>
          Error loading directory: {error}
        </ThemedText>
      </ThemedView>
    )
  }

  return (
    <ThemedView style={[styles.container, { backgroundColor: background }]}>
      <DirectoryList
        data={currentFolder?.children || []}
        onFolderPress={handleFolderPress}
        currentPath={navigationPath}
      />
    </ThemedView>
  )
}

HomeScreen.options = ({
  route,
}: {
  route: Route<string, { title?: string }>
}) => {
  const { title } = route.params || {}
  const textColor = useThemeColor({}, 'text')
  const background = useThemeColor({}, 'background')

  return {
    title: title || 'IMPLEMENTACIÓN ISO 45001',
    headerStyle: {
      backgroundColor: background,
    },
    headerTitleStyle: {
      color: textColor,
      fontSize: 20,
      fontWeight: '600',
    },
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
})
