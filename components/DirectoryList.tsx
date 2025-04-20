import { ThemedText } from '@/components/ThemedText'
import { ThemedView } from '@/components/ThemedView'
import { Colors } from '@/constants/Colors'
import { useColorScheme } from '@/hooks/useColorScheme'
import { useRouter } from 'expo-router'
import { FlatList, StyleSheet, TouchableOpacity } from 'react-native'

export interface GoogleDriveDirectoryDto {
  id: string
  name: string
  mimeType: string
  children?: GoogleDriveDirectoryDto[]
}

interface DirectoryListProps {
  data: GoogleDriveDirectoryDto[]
  onFolderPress?: (folder: GoogleDriveDirectoryDto) => void
}

export function DirectoryList({ data, onFolderPress }: DirectoryListProps) {
  const router = useRouter()
  const colorScheme = useColorScheme()
  const tintColor = Colors[colorScheme ?? 'light'].tint

  const handleItemPress = (item: GoogleDriveDirectoryDto) => {
    if (item.mimeType === 'application/vnd.google-apps.folder') {
      onFolderPress?.(item)
    } else if (item.mimeType === 'application/pdf') {
      router.push({
        pathname: '/(tabs)/pdf-viewer',
        params: {
          fileId: item.id,
          title: item.name,
        },
      })
    }
  }

  const renderItem = ({ item }: { item: GoogleDriveDirectoryDto }) => {
    return (
      <TouchableOpacity
        style={[styles.buttonContainer, { backgroundColor: tintColor }]}
        onPress={() => handleItemPress(item)}
      >
        <ThemedText style={styles.buttonText}>{item.name}</ThemedText>
      </TouchableOpacity>
    )
  }

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={data}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <ThemedView style={styles.separator} />}
      />
    </ThemedView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  listContent: {
    padding: 16,
    gap: 8,
  },
  buttonContainer: {
    borderRadius: 8,
    overflow: 'hidden',
    padding: 16,
    marginBottom: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'left',
  },
  separator: {
    height: 8,
  },
})
