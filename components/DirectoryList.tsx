import { ThemedText } from '@/components/ThemedText'
import { ThemedView } from '@/components/ThemedView'
import { useColorScheme } from '@/hooks/useColorScheme'
import { useThemeColor } from '@/hooks/useThemeColor'
import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { FlatList, StyleSheet, TouchableOpacity, View } from 'react-native'

export interface GoogleDriveDirectoryDto {
  id: string
  name: string
  mimeType: string
  children?: GoogleDriveDirectoryDto[]
}

interface DirectoryListProps {
  data: GoogleDriveDirectoryDto[]
  onFolderPress?: (folder: GoogleDriveDirectoryDto) => void
  currentPath?: string[]
}

export function DirectoryList({
  data,
  onFolderPress,
  currentPath = [],
}: DirectoryListProps) {
  const router = useRouter()
  const colorScheme = useColorScheme()
  const tintColor = useThemeColor({}, 'tint')
  const accentColor = useThemeColor({}, 'accentMain')
  const backgroundColor = useThemeColor({}, 'background')
  const textColor = useThemeColor({}, 'text')

  // Filter out unwanted file types (like Excel files) and keep folders and PDFs
  const filteredData = data.filter((item) => {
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

  const handleItemPress = (item: GoogleDriveDirectoryDto) => {
    if (item.mimeType === 'application/vnd.google-apps.folder') {
      onFolderPress?.(item)
    } else if (item.mimeType === 'application/pdf') {
      router.push({
        pathname: '/(tabs)/pdf-viewer',
        params: {
          fileId: item.id,
          title: item.name,
          path: JSON.stringify(currentPath),
        },
      })
    }
  }

  const renderItem = ({ item }: { item: GoogleDriveDirectoryDto }) => {
    const isPdf = item.mimeType === 'application/pdf'
    const itemBackgroundColor = isPdf ? accentColor : tintColor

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
          {isPdf && (
            <Ionicons
              name="document-text"
              size={28}
              color="#FFFFFF"
              style={styles.icon}
            />
          )}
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
