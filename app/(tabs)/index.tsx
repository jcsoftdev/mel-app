import { DirectoryList } from '@/components/DirectoryList'
import { ThemedText } from '@/components/ThemedText'
import { ThemedView } from '@/components/ThemedView'
import { useRootDirectory } from '@/hooks/useRootDirectory'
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

  useEffect(() => {
    if (data) {
      if (!folderId) {
        setCurrentFolder(data)
      } else {
        const findFolder = (
          items: typeof data.children,
          targetId: string
        ): typeof data | null => {
          if (!items) return null
          for (const item of items) {
            if (item.id === targetId) {
              return item
            }
            if (item.children) {
              const found = findFolder(item.children, targetId)
              if (found) return found
            }
          }
          return null
        }

        const folder = findFolder(data.children, folderId)
        setCurrentFolder(folder || data)
      }
    }
  }, [data, folderId])

  const handleBack = () => {
    router.back()
  }

  const handleFolderPress = (item: GoogleDriveDirectoryDto) => {
    if (item.mimeType === 'application/vnd.google-apps.folder') {
      router.push({
        pathname: '/(tabs)',
        params: {
          folderId: item.id,
          title: item.name,
        },
      })
    } else if (item.mimeType === 'application/pdf') {
      router.push({
        pathname: '/(tabs)/pdf-viewer',
        params: {
          fileId: item.id,
          title: item.name,
          folderId: folderId,
        },
      })
    }
  }

  if (loading) {
    return (
      <ThemedView style={styles.container}>
        <ActivityIndicator size="large" color="#D32F2F" />
      </ThemedView>
    )
  }

  if (error) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>Error loading directory: {error}</ThemedText>
      </ThemedView>
    )
  }

  return (
    <ThemedView style={styles.container}>
      <DirectoryList
        data={currentFolder?.children || []}
        onFolderPress={handleFolderPress}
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
  return {
    title: title || 'IMPLEMENTACIÓN ISO 45001',
    headerTitleStyle: {
      color: '#D32F2F',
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
