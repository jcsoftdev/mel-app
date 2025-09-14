import { Ionicons } from '@expo/vector-icons'
import React from 'react'
import {
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native'
import { useThemeColor } from '../../hooks/useThemeColor'
import { FormSubmissionResponseDto } from '../../types/forms'
import { ThemedText } from '../ThemedText'
import { ThemedView } from '../ThemedView'

interface FormSubmissionDetailProps {
  submission: FormSubmissionResponseDto
  onBack?: () => void
}

export function FormSubmissionDetail({
  submission,
  onBack,
}: FormSubmissionDetailProps) {
  const backgroundColor = useThemeColor({}, 'background')
  const borderColor = useThemeColor({}, 'icon')
  const textColor = useThemeColor({}, 'text')
  const cardColor = useThemeColor({}, 'card')

  const renderFieldValue = (field: any) => {
    if (field.fieldType === 'INPUT_FILE') {
      // Find the file for this field
      const file = submission.files?.find((f) => f.fieldId === field.id)
      if (file) {
        if (file.base64) {
          return (
            <Image
              source={{ uri: `data:image/jpeg;base64,${file.base64}` }}
              style={styles.imagePreview}
              resizeMode="cover"
            />
          )
        } else {
          return (
            <View
              style={[
                styles.fileInfo,
                { backgroundColor: cardColor, borderColor },
              ]}
            >
              <Ionicons name="image" size={24} color={textColor} />
              <ThemedText style={styles.fileName}>
                {file.originalName || file.fileName}
              </ThemedText>
              <ThemedText style={styles.fileSize}>
                {(file.size / 1024).toFixed(1)} KB
              </ThemedText>
            </View>
          )
        }
      }
      return <ThemedText style={styles.noData}>No file uploaded</ThemedText>
    }

    // Find the field value
    const fieldValue = submission.fields?.find((f) => f.fieldId === field.id)
    if (fieldValue?.value) {
      return (
        <ThemedText style={styles.fieldValue}>{fieldValue.value}</ThemedText>
      )
    }

    return <ThemedText style={styles.noData}>No data provided</ThemedText>
  }

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={onBack}>
          <Ionicons name="arrow-back" size={24} color={textColor} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <ThemedText style={styles.title}>
            {submission.user?.name || 'Usuario desconocido'}
          </ThemedText>
          <ThemedText style={styles.subtitle}>
            {new Date(submission.submittedAt).toLocaleString()}
          </ThemedText>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <View
            style={[
              styles.userInfo,
              { backgroundColor: cardColor, borderColor },
            ]}
          >
            <Ionicons name="person" size={20} color={textColor} />
            <View style={styles.userDetails}>
              <ThemedText style={styles.userName}>
                {submission.user?.name || 'Usuario desconocido'}
              </ThemedText>
              <ThemedText style={styles.userEmail}>
                {submission.user?.email || 'Sin email'}
              </ThemedText>
            </View>
          </View>

          <View style={styles.fieldsContainer}>
            <ThemedText style={styles.sectionTitle}>
              Respuestas del formulario
            </ThemedText>

            {submission.fields?.map((fieldValue) => (
              <View
                key={fieldValue.id}
                style={[
                  styles.fieldItem,
                  { backgroundColor: cardColor, borderColor },
                ]}
              >
                <ThemedText style={styles.fieldLabel}>
                  {fieldValue.field.label}
                  {fieldValue.field.isRequired && (
                    <ThemedText style={styles.required}> *</ThemedText>
                  )}
                </ThemedText>

                {fieldValue.field.fieldType === 'INPUT_FILE' ? (
                  renderFieldValue(fieldValue.field)
                ) : (
                  <ThemedText style={styles.fieldValue}>
                    {fieldValue.value || 'No data provided'}
                  </ThemedText>
                )}
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </ThemedView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  backButton: {
    padding: 8,
    marginRight: 8,
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    opacity: 0.7,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 20,
  },
  userDetails: {
    marginLeft: 12,
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  userEmail: {
    fontSize: 14,
    opacity: 0.8,
  },
  fieldsContainer: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  fieldItem: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 12,
  },
  fieldLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  required: {
    color: '#D32F2F',
  },
  fieldValue: {
    fontSize: 16,
    lineHeight: 24,
  },
  noData: {
    fontSize: 16,
    opacity: 0.6,
    fontStyle: 'italic',
  },
  fileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  fileName: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  fileSize: {
    fontSize: 14,
    opacity: 0.7,
  },
  imagePreview: {
    width: '100%',
    height: 200,
    borderRadius: 8,
  },
})
