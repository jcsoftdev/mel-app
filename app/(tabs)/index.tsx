import { DirectoryList, SectionListItem } from '@/components/DirectoryList'
import { ThemedText } from '@/components/ThemedText'
import { ThemedView } from '@/components/ThemedView'
import { useSectionsTree } from '@/hooks/useSectionsTree'
import { useThemeColor } from '@/hooks/useThemeColor'
import { useSectionsStore } from '@/store/sectionsStore'
import { SectionTreeResponse } from '@/types/sections'
import { Route } from '@react-navigation/native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import { ActivityIndicator, StyleSheet } from 'react-native'

export default function HomeScreen() {
  const router = useRouter()
  const { sectionId } = useLocalSearchParams<{
    sectionId: string
  }>()
  const { data, loading, error, refetch } = useSectionsTree()
  const { findSectionById, findSectionPath } = useSectionsStore()
  const [currentSection, setCurrentSection] =
    useState<SectionTreeResponse | null>(null)
  const [navigationPath, setNavigationPath] = useState<string[]>([])
  const [refreshing, setRefreshing] = useState(false)
  const tintColor = useThemeColor({}, 'tint')
  const textColor = useThemeColor({}, 'text')
  const background = useThemeColor({}, 'background')

  useEffect(() => {
    if (data) {
      if (!sectionId) {
        // Create a root section with all top-level sections as children
        const rootSection: SectionTreeResponse = {
          id: 'root',
          name: 'Sections',
          children: data,
          createdAt: new Date().toISOString(),
          driveId: 'root',
          formsCount: 0,
          forms: [],
        }
        setCurrentSection(rootSection)
        setNavigationPath([])
      } else {
        const section = findSectionById(sectionId)
        if (section) {
          setCurrentSection(section)
          setNavigationPath(findSectionPath(sectionId))
        } else {
          // Fallback to root if section not found
          const rootSection: SectionTreeResponse = {
            id: 'root',
            name: 'Sections',
            children: data,
            createdAt: new Date().toISOString(),
            driveId: 'root',
            formsCount: 0,
            forms: [],
          }
          setCurrentSection(rootSection)
          setNavigationPath([])
        }
      }
    }
  }, [data, sectionId])

  const handleItemPress = (item: SectionListItem) => {
    console.log({ item })
    if (item.type === 'folder') {
      const newPath = [...navigationPath, item.id]
      router.push({
        pathname: '/(tabs)',
        params: {
          sectionId: item.id,
          title: item.name,
          path: JSON.stringify(newPath),
        },
      })
    } else if (item.type === 'document') {
      router.push({
        pathname: '/(tabs)/pdf-viewer',
        params: {
          fileId: item.id,
          title: item.name,
          path: JSON.stringify(navigationPath),
        },
      })
    } else if (item.type === 'form') {
      router.push({
        pathname: '/(tabs)/forms',
        params: {
          formId: item.forms[0].id,
          title: item.name,
        },
      })
    }
  }

  const handleBack = () => {
    if (navigationPath.length > 1) {
      const parentSectionId = navigationPath[navigationPath.length - 2]
      const parentSection = findSectionById(parentSectionId)
      router.push({
        pathname: '/(tabs)',
        params: {
          sectionId: parentSectionId,
          title: parentSection?.name,
        },
      })
    } else {
      router.back()
    }
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    await refetch()
    setRefreshing(false)
  }

  const findSectionByIdLocal = (
    sections: SectionTreeResponse[],
    targetId: string
  ): SectionTreeResponse | null => {
    for (const section of sections) {
      if (section.id === targetId) {
        return section
      }
      if (section.children) {
        const found = findSectionByIdLocal(section.children, targetId)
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

  if (error || !data || !currentSection) {
    return (
      <ThemedView style={[styles.container, { backgroundColor: background }]}>
        <ThemedText style={{ color: textColor }}>
          Error loading sections: {error || 'Failed to load sections'}
        </ThemedText>
      </ThemedView>
    )
  }

  return (
    <ThemedView style={[styles.container, { backgroundColor: background }]}>
      <DirectoryList
        data={currentSection}
        onItemPress={handleItemPress}
        currentPath={navigationPath}
        onRefresh={handleRefresh}
        refreshing={refreshing}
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
