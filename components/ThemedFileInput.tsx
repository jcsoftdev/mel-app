import { useThemeColor } from '@/hooks/useThemeColor'
import { Ionicons } from '@expo/vector-icons'
import * as ImagePicker from 'expo-image-picker'
import React from 'react'
import { Alert, Image, StyleSheet, TouchableOpacity, View } from 'react-native'
import { ThemedText } from './ThemedText'

interface ThemedFileInputProps {
  value?: any
  onFileChange: (file: any) => void
  placeholder?: string
  error?: string
  disabled?: boolean
  fieldId?: string
  isEditMode?: boolean
  existingFileId?: string
  existingFileBase64?: string
}

export default function ThemedFileInput({
  value,
  onFileChange,
  placeholder = 'Seleccionar foto',
  error,
  disabled = false,
  fieldId,
  isEditMode = false,
  existingFileId,
  existingFileBase64,
}: ThemedFileInputProps) {
  const backgroundColor = useThemeColor({}, 'background')
  const textColor = useThemeColor({}, 'text')
  const borderColor = useThemeColor({}, 'border')
  const errorColor = useThemeColor({}, 'error')
  const tintColor = useThemeColor({}, 'tint')

  const showImagePicker = () => {
    if (disabled) return

    Alert.alert('Seleccionar Foto', 'Elige una opción', [
      {
        text: 'Cámara',
        onPress: () => openCamera(),
      },
      {
        text: 'Galería',
        onPress: () => openGallery(),
      },
      {
        text: 'Cancelar',
        style: 'cancel',
      },
    ])
  }

  const openCamera = async () => {
    try {
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync()

      if (permissionResult.granted === false) {
        Alert.alert('Error', 'Se requiere permiso para acceder a la cámara')
        return
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      })

      if (!result.canceled && result.assets && result.assets.length > 0) {
        handleImageResult(result.assets[0])
      }
    } catch (error) {
      console.error('Error opening camera:', error)
      Alert.alert('Error', 'No se pudo abrir la cámara')
    }
  }

  const openGallery = async () => {
    try {
      const permissionResult =
        await ImagePicker.requestMediaLibraryPermissionsAsync()

      if (permissionResult.granted === false) {
        Alert.alert('Error', 'Se requiere permiso para acceder a la galería')
        return
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      })

      if (!result.canceled && result.assets && result.assets.length > 0) {
        handleImageResult(result.assets[0])
      }
    } catch (error) {
      console.error('Error opening gallery:', error)
      Alert.alert('Error', 'No se pudo abrir la galería')
    }
  }

  const handleImageResult = (asset: any) => {
    // Validate file size (5MB limit for images)
    const maxSize = 5 * 1024 * 1024
    if (asset.fileSize && asset.fileSize > maxSize) {
      Alert.alert('Error', 'La imagen es demasiado grande. Máximo 5MB.')
      return
    }

    // Create a File-like object
    const fileObject = {
      id: fieldId,
      name: `photo_${fieldId}_${Date.now()}.jpg`,
      size: asset.fileSize,
      type: 'image/jpeg',
      uri: asset.uri,
      width: asset.width,
      height: asset.height,
    }

    onFileChange(fileObject)
  }

  const handleRemoveFile = () => {
    if (disabled) return
    onFileChange(null)
  }

  const getImagePreviewUri = () => {
    if (value?.uri) {
      return value.uri
    }

    if (existingFileBase64) {
      // Return base64 image URL from backend
      // Check if it already has data URI prefix, if not add it
      if (existingFileBase64.startsWith('data:')) {
        return existingFileBase64
      } else {
        return `data:image/jpeg;base64,${existingFileBase64}`
      }
    }

    return null
  }

  const isImageFile = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase()
    return ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension || '')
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
        onPress={showImagePicker}
        disabled={disabled}
      >
        <View style={styles.fileContent}>
          {value || existingFileId ? (
            <>
              {getImagePreviewUri() ? (
                <Image
                  source={{ uri: getImagePreviewUri() }}
                  style={styles.imagePreview}
                  resizeMode="cover"
                />
              ) : (
                <Ionicons
                  name="image"
                  size={20}
                  color={tintColor}
                  style={styles.fileIcon}
                />
              )}
              <View style={styles.fileInfo}>
                <ThemedText
                  style={[styles.fileName, { color: textColor }]}
                  numberOfLines={1}
                >
                  {value?.name || 'Foto existente'}
                </ThemedText>
                {value?.size && (
                  <ThemedText
                    style={[styles.fileSize, { color: textColor + '80' }]}
                  >
                    {(value.size / 1024).toFixed(1)} KB
                  </ThemedText>
                )}
              </View>
              {!disabled && (
                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={handleRemoveFile}
                >
                  <Ionicons name="close-circle" size={20} color={errorColor} />
                </TouchableOpacity>
              )}
            </>
          ) : (
            <>
              <Ionicons
                name="camera-outline"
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
  imagePreview: {
    width: 40,
    height: 40,
    borderRadius: 8,
    marginRight: 8,
  },
})
