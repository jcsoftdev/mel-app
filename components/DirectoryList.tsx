import { ThemedText } from '@/components/ThemedText'
import { ThemedView } from '@/components/ThemedView'
import { useColorScheme } from '@/hooks/useColorScheme'
import { useThemeColor } from '@/hooks/useThemeColor'
import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { FlatList, StyleSheet, TouchableOpacity, View } from 'react-native'
import { SectionTreeResponse, DocumentDto } from '@/types/sections'

export interface GoogleDriveDirectoryDto {
  id: string
  name: string
  mimeType: string
  parentId?: string
  children?: GoogleDriveDirectoryDto[]
}

export interface SectionListItem {
  id: string
  name: string
  type: 'folder' | 'document'
  children?: SectionTreeResponse[]
  documents?: DocumentDto[]
}

interface DirectoryListProps {
  data: SectionTreeResponse[] | GoogleDriveDirectoryDto[]
  onItemPress: (item: SectionListItem | GoogleDriveDirectoryDto) => void
  mode?: 'sections' | 'googledrive'
  currentPath?: string[]
}

export function DirectoryList({
  data,
  onItemPress,
  mode = 'googledrive',
  currentPath = [],
}: DirectoryListProps) {
  const router = useRouter()
  const colorScheme = useColorScheme()
  const tintColor = useThemeColor({}, 'tint')
  const accentColor = useThemeColor({}, 'accentMain')
  const backgroundColor = useThemeColor({}, 'background')
  const textColor = useThemeColor({}, 'text')

  // Convert sections and documents to list items or filter Google Drive items
  const getListItems = (): (SectionListItem | GoogleDriveDirectoryDto)[] => {
    if (mode === 'sections') {
      const sectionItems: SectionListItem[] = (data as SectionTreeResponse[])?.map(section => ({
        id: section.id,
        name: section.name,
        type: 'folder' as const,
        children: section.children,
        documents: section.documents,
      })) || []
      return sectionItems
    } else {
      // Google Drive mode - filter for folders and PDFs only
      const googleData = data as GoogleDriveDirectoryDto[]
      return googleData.filter((item) => {
        // Always keep folders
        if (item.mimeType === 'application/vnd.google-apps.folder') {
          return true
        }
        // Only keep PDF files
        if (item.mimeType === 'application/pdf') {
          return true
        }
        // Filter out everything else
        return false
      })
    }
  }
  
  const filteredData = getListItems()

  const handleItemPress = (item: SectionListItem | GoogleDriveDirectoryDto) => {
    if ('type' in item) {
      // Section mode
      onItemPress(item)
    } else {
      // Google Drive mode
      if (item.mimeType === 'application/pdf') {
        router.push({
          pathname: '/(tabs)/pdf-viewer',
          params: {
            fileId: item.id,
            title: item.name,
            path: JSON.stringify(currentPath),
          },
        })
      } else {
        onItemPress(item)
      }
    }
  }

  const getIcon = (item: SectionListItem | GoogleDriveDirectoryDto) => {
    if ('type' in item) {
      // Section mode
      if (item.type === 'folder') {
        return 'folder'
      } else if (item.type === 'document') {
        return 'document-text'
      }
      return 'document'
    } else {
      // Google Drive mode
      if (item.mimeType === 'application/vnd.google-apps.folder') {
        return 'folder'
      } else if (item.mimeType === 'application/pdf') {
        return 'document-text'
      }
      return 'document'
    }
  }

  const renderItem = ({ item }: { item: SectionListItem | GoogleDriveDirectoryDto }) => {
    const isPdf = ('type' in item && item.type === 'document') || 
                  ('mimeType' in item && item.mimeType === 'application/pdf')
    const itemBackgroundColor = isPdf ? accentColor : tintColor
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
              isPdf && styles.pdfText,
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
        contentContainerStyle={styles.listContent}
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
