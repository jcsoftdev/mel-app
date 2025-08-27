import { Route } from '@react-navigation/native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import { ActivityIndicator, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { DirectoryList, SectionListItem } from '@/components/DirectoryList'
import { ThemedText } from '@/components/ThemedText'
import { ThemedView } from '@/components/ThemedView'
import Wrapper from '@/components/Wrapper'
import { useSectionsTree } from '@/hooks/useSectionsTree'
import { useSectionsStore } from '@/store/sectionsStore'
import { SectionTreeResponse } from '@/types/sections'

export default function ExploreScreen() {
  const router = useRouter()
  const { sectionId } = useLocalSearchParams<{
    sectionId: string
  }>()
  const { data, loading, error } = useSectionsTree()
  const { findSectionById, findSectionPath } = useSectionsStore()
  const [currentSection, setCurrentSection] = useState<SectionTreeResponse | null>(null)
  const [currentPath, setCurrentPath] = useState<string[]>([])

  useEffect(() => {
    if (data) {
      if (!sectionId) {
        // Create a root section with all top-level sections as children
      const rootSection: SectionTreeResponse = {
        id: 'root',
        name: 'Sections',
        children: data,
        createdAt: new Date().toISOString(),
      }
      setCurrentSection(rootSection)
        setCurrentPath([])
      } else {
        const section = findSectionById(sectionId)
        if (section) {
          setCurrentSection(section)
          setCurrentPath(findSectionPath(sectionId))
        } else {
          // Fallback to root if section not found
      const rootSection: SectionTreeResponse = {
        id: 'root',
        name: 'Sections',
        children: data,
        createdAt: new Date().toISOString(),
      }
      setCurrentSection(rootSection)
          setCurrentPath([])
        }
      }
    }
  }, [data, sectionId, findSectionById, findSectionPath])

  const handleBack = () => {
    if (currentPath.length > 1) {
      const parentSectionId = currentPath[currentPath.length - 2]
      router.push({
        pathname: '/(tabs)/explore',
        params: {
          sectionId: parentSectionId,
        },
      })
    } else if (currentPath.length === 1) {
      router.push('/(tabs)/explore')
    } else {
      router.back()
    }
  }

  const handleItemPress = (item: SectionListItem | any) => {
    if ('type' in item && item.type === 'section') {
      router.push({
        pathname: '/(tabs)/explore',
        params: {
          sectionId: item.id,
          title: item.name,
        },
      })
    } else if ('type' in item && item.type === 'document' && item.mimeType === 'application/pdf') {
      router.push({
        pathname: '/(tabs)/pdf-viewer',
        params: {
          fileId: item.id,
          title: item.name,
          sectionId: sectionId,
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
            <ThemedText>Loading sections...</ThemedText>
          </ThemedView>
        </Wrapper>
      </SafeAreaView>
    )
  }

  if (error || !data || !currentSection) {
    return (
      <SafeAreaView style={styles.container}>
        <Wrapper>
          <ThemedView style={styles.errorContainer}>
            <ThemedText style={styles.errorText}>
              {error || 'Failed to load sections'}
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
          data={currentSection?.children || []}
          onItemPress={handleItemPress}
          mode="sections"
        />
      </Wrapper>
    </SafeAreaView>
  )
}

ExploreScreen.options = ({
  route,
}: {
  route: Route<string, { title?: string; sectionId?: string }>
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
