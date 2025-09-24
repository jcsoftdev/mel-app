import { ThemedText } from '@/components/ThemedText'
import { ThemedView } from '@/components/ThemedView'
import { useThemeColor } from '@/hooks/useThemeColor'
import { DocumentDto, SectionTreeResponse } from '@/types/sections'
import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { FlatList, StyleSheet, TouchableOpacity, View } from 'react-native'
import { RefreshControl } from 'react-native-gesture-handler'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

export interface SectionListItem {
  id: string
  name: string
  type: 'folder' | 'document' | 'form'
  folders?: SectionTreeResponse[]
  documents?: DocumentDto[]
  sectionId?: string
  createdAt?: string
  driveId?: string
  formsCount: number
  forms: {
    id: string
    driveId: string
  }[]
}

interface DirectoryListProps {
  data: SectionTreeResponse
  onItemPress: (item: SectionListItem) => void
  currentPath?: string[]
  onRefresh?: () => void
  refreshing?: boolean
}

export function DirectoryList({
  data,
  onItemPress,
  currentPath = [],
  onRefresh,
  refreshing = false,
}: DirectoryListProps) {
  const router = useRouter()
  const tintColor = useThemeColor({}, 'tint')
  const accentColor = useThemeColor({}, 'accentMain')
  const backgroundColor = useThemeColor({}, 'background')
  const formColor = useThemeColor({}, 'form')
  const textColor = useThemeColor({}, 'text')
  const insets = useSafeAreaInsets()

  const getListItems = (): SectionListItem[] => {
    const items: SectionListItem[] = []
    console.log(data)
    data.children?.forEach((section) => {
      console.log({ section })
      items.push({
        id: section.id,
        name: section.name,
        type: section.formsCount > 0 ? 'form' : 'folder',
        folders: section.children,
        documents: section.documents,
        createdAt: section.createdAt,
        formsCount: section.formsCount || 0,
        forms: section.forms || [],
      })
    })

    data.documents?.forEach((document) => {
      items.push({
        id: document.id,
        name: document.title,
        type: 'document' as const,
        documents: data.documents,
        createdAt: document.createdAt,
        driveId: document.driveId,
        formsCount: 0,
        forms: [],
      })
    })

    return items
  }

  const filteredData = getListItems()

  const handleItemPress = (item: SectionListItem) => {
    if (item.type === 'document') {
      console.log({ item })
      // Navigate to PDF viewer for documents
      router.push({
        pathname: '/(tabs)/pdf-viewer',
        params: {
          fileId: item.driveId,
          title: item.name,
          path: JSON.stringify(currentPath),
        },
      })
    } else {
      // Delegate folder handling to parent
      onItemPress(item)
    }
  }

  const getIcon = (item: SectionListItem) => {
    if (item.formsCount > 0) {
      console.log({ item })
      return 'paper-plane'
    } else if (item.type === 'folder') {
      return 'folder'
    } else if (item.type === 'document') {
      return 'document-text'
    }
    return 'document'
  }

  const renderItem = ({ item }: { item: SectionListItem }) => {
    const isDocument = item.type === 'document'
    const isForm = item.formsCount > 0
    const itemBackgroundColor = isDocument
      ? accentColor
      : isForm
      ? formColor
      : tintColor
    const iconName = getIcon(item)
    return (
      <TouchableOpacity
        style={[
          styles.buttonContainer,
          {
            backgroundColor: itemBackgroundColor,
            shadowColor: textColor,
          },
        ]}
        onPress={() => handleItemPress(item)}
      >
        <View style={styles.contentContainer}>
          <Ionicons
            name={iconName as any}
            size={28}
            color="#FFFFFF"
            style={styles.icon}
          />
          <ThemedText
            style={[
              styles.buttonText,
              { color: '#FFFFFF' },
              isDocument && styles.pdfText,
            ]}
            lightColor="#FFFFFF"
            darkColor="#FFFFFF"
          >
            {item.name}
          </ThemedText>
        </View>
      </TouchableOpacity>
    )
  }

  return (
    <ThemedView style={[styles.container, { backgroundColor }]}>
      <FlatList
        data={filteredData}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: Math.max(100, insets.bottom + 80) },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={tintColor}
          />
        }
      />
    </ThemedView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: 24,
    gap: 22,
  },
  buttonContainer: {
    borderRadius: 16,
    overflow: 'hidden',
    padding: 32,
    minHeight: 90,
    justifyContent: 'center',
    elevation: 3,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.15,
    shadowRadius: 5,
  },
  contentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    marginRight: 16,
  },
  buttonText: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'left',
    letterSpacing: 0.3,
    flex: 1,
  },
  pdfText: {
    marginLeft: 0,
  },
})
