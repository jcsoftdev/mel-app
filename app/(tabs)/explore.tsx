import { Route } from '@react-navigation/native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import { ActivityIndicator, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { DirectoryList } from '@/components/DirectoryList'
import { ThemedText } from '@/components/ThemedText'
import { ThemedView } from '@/components/ThemedView'
import Wrapper from '@/components/Wrapper'
import { useRootDirectory } from '@/hooks/useRootDirectory'
import { GoogleDriveDirectoryDto } from '@/types/googleDrive'

export default function ExploreScreen() {
  const router = useRouter()
  const { folderId } = useLocalSearchParams<{
    folderId: string
  }>()
  const { data, loading, error } = useRootDirectory()
  const [currentFolder, setCurrentFolder] = useState<typeof data | null>(null)
  const [currentPath, setCurrentPath] = useState<string[]>([])

  useEffect(() => {
    if (data) {
      if (!folderId) {
        setCurrentFolder(data)
        setCurrentPath([])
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
        setCurrentPath(path)
      }
    }
  }, [data, folderId])

  const handleBack = () => {
    if (currentPath.length > 1) {
      const parentFolderId = currentPath[currentPath.length - 2]
      router.push({
        pathname: '/(tabs)/explore',
        params: {
          folderId: parentFolderId,
        },
      })
    } else {
      router.back()
    }
  }

  const handleFolderPress = (item: GoogleDriveDirectoryDto) => {
    if (item.mimeType === 'application/vnd.google-apps.folder') {
      router.push({
        pathname: '/(tabs)/explore',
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
          currentPath: JSON.stringify(currentPath),
        },
      })
    }
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <Wrapper>
          <ThemedView style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#D32F2F" />
            <ThemedText>Loading directory...</ThemedText>
          </ThemedView>
        </Wrapper>
      </SafeAreaView>
    )
  }

  if (error || !data || !currentFolder) {
    return (
      <SafeAreaView style={styles.container}>
        <Wrapper>
          <ThemedView style={styles.errorContainer}>
            <ThemedText style={styles.errorText}>
              {error || 'Failed to load directory'}
            </ThemedText>
          </ThemedView>
        </Wrapper>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <Wrapper>
        <DirectoryList
          data={currentFolder?.children || []}
          onFolderPress={handleFolderPress}
        />
      </Wrapper>
    </SafeAreaView>
  )
}

ExploreScreen.options = ({
  route,
}: {
  route: Route<string, { title?: string; folderId?: string }>
}) => {
  const { title } = route.params || {}
  return {
    title: title || 'Explore',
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
    width: '100%',
    height: '100%',
    backgroundColor: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  errorText: {
    color: '#D32F2F',
    textAlign: 'center',
    fontSize: 16,
  },
})
