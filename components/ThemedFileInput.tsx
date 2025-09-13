import { useThemeColor } from '@/hooks/useThemeColor'
import { Ionicons } from '@expo/vector-icons'
import * as DocumentPicker from 'expo-document-picker'
import React from 'react'
import { Alert, StyleSheet, TouchableOpacity, View } from 'react-native'
import { ThemedText } from './ThemedText'

interface ThemedFileInputProps {
  value?: any
  onFileChange: (file: any) => void
  placeholder?: string
  error?: string
  disabled?: boolean
  fieldId?: string
}

export default function ThemedFileInput({
  value,
  onFileChange,
  placeholder = 'Seleccionar archivo',
  error,
  disabled = false,
  fieldId,
}: ThemedFileInputProps) {
  const backgroundColor = useThemeColor({}, 'background')
  const textColor = useThemeColor({}, 'text')
  const borderColor = useThemeColor({}, 'border')
  const errorColor = useThemeColor({}, 'error')
  const tintColor = useThemeColor({}, 'tint')

  const handleFileSelect = async () => {
    if (disabled) return

    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      })

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0]

        // Validate file size (10MB limit)
        const maxSize = 10 * 1024 * 1024
        if (file.size && file.size > maxSize) {
          Alert.alert('Error', 'El archivo es demasiado grande. Máximo 10MB.')
          return
        }

        file.name = fieldId ?? ''
        // Create a File-like object
        const fileObject = {
          id: fieldId,
          name: file.name,
          size: file.size,
          type: file.mimeType || 'application/octet-stream',
          uri: file.uri,
        }

        onFileChange(fileObject)
      }
    } catch (error) {
      console.error('Error selecting file:', error)
      Alert.alert('Error', 'No se pudo seleccionar el archivo')
    }
  }

  const handleRemoveFile = () => {
    if (disabled) return
    onFileChange(null)
  }

  const getFileIcon = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase()
    switch (extension) {
      case 'pdf':
        return 'document-text'
      case 'doc':
      case 'docx':
        return 'document'
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        return 'image'
      case 'mp4':
      case 'mov':
      case 'avi':
        return 'videocam'
      case 'mp3':
      case 'wav':
        return 'musical-notes'
      default:
        return 'document-attach'
    }
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[
          styles.fileInput,
          {
            backgroundColor,
            borderColor: error ? errorColor : borderColor,
            borderWidth: error ? 2 : 1,
            opacity: disabled ? 0.6 : 1,
          },
        ]}
        onPress={handleFileSelect}
        disabled={disabled}
      >
        <View style={styles.fileContent}>
          {value ? (
            <>
              <Ionicons
                name={getFileIcon(value.name)}
                size={20}
                color={tintColor}
                style={styles.fileIcon}
              />
              <View style={styles.fileInfo}>
                <ThemedText
                  style={[styles.fileName, { color: textColor }]}
                  numberOfLines={1}
                >
                  {value.name}
                </ThemedText>
                {value.size && (
                  <ThemedText
                    style={[styles.fileSize, { color: textColor + '80' }]}
                  >
                    {(value.size / 1024).toFixed(1)} KB
                  </ThemedText>
                )}
              </View>
              <TouchableOpacity
                style={styles.removeButton}
                onPress={handleRemoveFile}
                disabled={disabled}
              >
                <Ionicons name="close-circle" size={20} color={errorColor} />
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Ionicons
                name="cloud-upload-outline"
                size={20}
                color={textColor + '80'}
                style={styles.uploadIcon}
              />
              <ThemedText
                style={[styles.placeholder, { color: textColor + '80' }]}
              >
                {placeholder}
              </ThemedText>
            </>
          )}
        </View>
      </TouchableOpacity>

      {error && (
        <ThemedText style={[styles.errorText, { color: errorColor }]}>
          {error}
        </ThemedText>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  fileInput: {
    borderRadius: 8,
    padding: 12,
    minHeight: 48,
    justifyContent: 'center',
  },
  fileContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  fileIcon: {
    marginRight: 8,
  },
  uploadIcon: {
    marginRight: 8,
  },
  fileInfo: {
    flex: 1,
  },
  fileName: {
    fontSize: 14,
    fontWeight: '500',
  },
  fileSize: {
    fontSize: 12,
    marginTop: 2,
  },
  placeholder: {
    fontSize: 14,
  },
  removeButton: {
    padding: 4,
  },
  errorText: {
    fontSize: 12,
    marginTop: 4,
  },
})
