import React, { useEffect, useState } from 'react'
import {
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StyleSheet,
  Dimensions,
  RefreshControl,
  Linking,
  Modal,
  Image,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { router } from 'expo-router'
import { ThemedView } from '@/components/ThemedView'
import { ThemedText } from '@/components/ThemedText'
import { useThemeColor } from '@/hooks/useThemeColor'
import { apiService } from '@/services/api'
import { FileMetadataResponseDto } from '@/types/forms'
import Wrapper from '@/components/Wrapper'

const { width } = Dimensions.get('window')

interface SubmissionWithForm {
  id: string
  formId: string
  submittedAt: string
  fields: any[]
  files: any[]
  form: {
    id: string
    title: string
    description?: string
  }
}

export default function SubmissionsScreen() {
  const [submissions, setSubmissions] = useState<SubmissionWithForm[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<FileMetadataResponseDto | null>(null)
  const [fileModalVisible, setFileModalVisible] = useState(false)

  const backgroundColor = useThemeColor({}, 'background')
  const textColor = useThemeColor({}, 'text')
  const cardColor = useThemeColor({}, 'card')
  const borderColor = useThemeColor({}, 'border')
  const primaryColor = useThemeColor({}, 'tint')
  const errorColor = useThemeColor({}, 'error')
  const secondaryTextColor = useThemeColor({}, 'tabIconDefault')

  const fetchSubmissions = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setIsRefreshing(true)
      } else {
        setIsLoading(true)
      }
      setError(null)

      // First get all forms
      const formsResponse = await apiService.getForms()
      if (!formsResponse.data) {
        setError(formsResponse.error || 'Error al cargar los formularios')
        return
      }

      // Then get user's submission for each form
      const submissionsWithForms: SubmissionWithForm[] = []
      
      for (const form of formsResponse.data) {
        try {
          const submissionResponse = await apiService.getMySubmission(form.id)
          if (submissionResponse.data) {
            submissionsWithForms.push({
              ...submissionResponse.data,
              form: {
                id: form.id,
                title: form.title,
                description: form.description,
              },
            })
          }
        } catch (err) {
          // Skip forms where user has no submission
          console.log(`No submission found for form ${form.id}`)
        }
      }

      setSubmissions(submissionsWithForms)
    } catch (err) {
      console.error('Error fetching submissions:', err)
      setError('Error de conexión al cargar las entregas')
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }

  useEffect(() => {
    fetchSubmissions()
  }, [])

  const handleSubmissionPress = (submission: SubmissionWithForm) => {
    // Show submission details in read-only mode
    Alert.alert(
      submission.form.title,
      `Entrega completada el ${new Date(submission.submittedAt).toLocaleDateString('es-ES')}\n\nCampos completados: ${submission.fields.filter(f => f.value && f.value.toString().trim() !== '').length}/${submission.fields.length}\nArchivos adjuntos: ${submission.files.length}`,
      [
        {
          text: 'Ver Detalles',
          onPress: () => showSubmissionDetails(submission)
        },
        {
          text: 'Cerrar',
          style: 'cancel'
        }
      ]
    )
  }

  const showSubmissionDetails = (submission: SubmissionWithForm) => {
    const details = submission.fields
      .filter(field => field.value && field.value.toString().trim() !== '')
      .map(field => `${field.field.label}: ${field.value}`)
      .join('\n')
    
    const filesList = submission.files.length > 0 
      ? `\n\nArchivos:\n${submission.files.map(f => f.fileName).join('\n')}`
      : ''
    
    Alert.alert(
      'Detalles de la Entrega',
      details + filesList,
      [{ text: 'OK' }]
    )
  }

  const handleFilePress = (file: FileMetadataResponseDto) => {
    setSelectedFile(file)
    setFileModalVisible(true)
  }

  const handleDownloadFile = async (file: FileMetadataResponseDto) => {
    try {
      if (file.driveFileId) {
        // Use the existing downloadFile method from apiService
        await apiService.downloadFile(file.driveFileId)
      } else {
        Alert.alert('Error', 'No se puede descargar el archivo')
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo abrir el archivo')
    }
  }

  const handleRefresh = () => {
    fetchSubmissions(true)
  }

  const renderSubmissionCard = (submission: SubmissionWithForm) => {
    const submissionDate = new Date(submission.submittedAt)
    const formattedDate = submissionDate.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
    const formattedTime = submissionDate.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
    })

    const filledFields = submission.fields.filter(field => 
      field.value && field.value.toString().trim() !== ''
    ).length
    const totalFields = submission.fields.length
    const hasFiles = submission.files && submission.files.length > 0

    return (
      <TouchableOpacity
        key={submission.id}
        style={[
          styles.submissionCard,
          {
            backgroundColor: cardColor,
            borderColor: borderColor,
          },
        ]}
        onPress={() => handleSubmissionPress(submission)}
        activeOpacity={0.7}
      >
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleContainer}>
            <ThemedText style={[styles.cardTitle, { color: textColor }]}>
              {submission.form.title}
            </ThemedText>
            <View style={[styles.statusBadge, { backgroundColor: primaryColor }]}>
              <ThemedText style={[styles.statusText, { color: 'white' }]}>
                Completado
              </ThemedText>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color={secondaryTextColor} />
        </View>

        {submission.form.description && (
          <ThemedText style={[styles.cardDescription, { color: secondaryTextColor }]}>
            {submission.form.description}
          </ThemedText>
        )}

        <View style={styles.cardStats}>
          <View style={styles.statItem}>
            <Ionicons name="document-text" size={16} color={primaryColor} />
            <ThemedText style={[styles.statText, { color: secondaryTextColor }]}>
              {filledFields}/{totalFields} campos
            </ThemedText>
          </View>
          {hasFiles && (
            <View style={styles.statItem}>
              <Ionicons name="attach" size={16} color={primaryColor} />
              <ThemedText style={[styles.statText, { color: secondaryTextColor }]}>
                {submission.files.length} archivo(s)
              </ThemedText>
            </View>
          )}
        </View>

        {hasFiles && (
          <View style={styles.filesContainer}>
            <ThemedText style={[styles.filesLabel, { color: textColor }]}>Archivos adjuntos:</ThemedText>
            {submission.files.map((file, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.fileButton, { backgroundColor: primaryColor + '20', borderColor: primaryColor }]}
                onPress={() => handleFilePress(file)}
              >
                <View style={styles.fileInfo}>
                  <Ionicons name="document" size={16} color={primaryColor} />
                  <ThemedText style={[styles.fileName, { color: textColor }]}>{file.fileName}</ThemedText>
                </View>
                {file.fileSize && (
                  <ThemedText style={[styles.fileSize, { color: secondaryTextColor }]}>
                    {Math.round(file.fileSize / 1024)} KB
                  </ThemedText>
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View style={styles.cardFooter}>
          <View style={styles.dateContainer}>
            <Ionicons name="calendar" size={14} color={secondaryTextColor} />
            <ThemedText style={[styles.dateText, { color: secondaryTextColor }]}>
              {formattedDate}
            </ThemedText>
          </View>
          <View style={styles.timeContainer}>
            <Ionicons name="time" size={14} color={secondaryTextColor} />
            <ThemedText style={[styles.timeText, { color: secondaryTextColor }]}>
              {formattedTime}
            </ThemedText>
          </View>
        </View>
      </TouchableOpacity>
    )
  }

  if (isLoading) {
    return (
      <Wrapper>
        <ThemedView style={[styles.container, { backgroundColor }]}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={primaryColor} />
            <ThemedText style={[styles.loadingText, { color: textColor }]}>
              Cargando entregas...
            </ThemedText>
          </View>
        </ThemedView>
      </Wrapper>
    )
  }

  if (error) {
    return (
      <Wrapper>
        <ThemedView style={[styles.container, { backgroundColor }]}>
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={48} color={errorColor} />
            <ThemedText style={[styles.errorTitle, { color: errorColor }]}>
              Error
            </ThemedText>
            <ThemedText style={[styles.errorText, { color: textColor }]}>
              {error}
            </ThemedText>
            <TouchableOpacity
              style={[styles.retryButton, { backgroundColor: primaryColor }]}
              onPress={() => fetchSubmissions()}
            >
              <ThemedText style={[styles.retryButtonText, { color: 'white' }]}>
                Reintentar
              </ThemedText>
            </TouchableOpacity>
          </View>
        </ThemedView>
      </Wrapper>
    )
  }

  return (
    <Wrapper>
      <ThemedView style={[styles.container, { backgroundColor }]}>
        <View style={styles.header}>
          <ThemedText style={[styles.title, { color: textColor }]}>
            Mis Entregas
          </ThemedText>
          <ThemedText style={[styles.subtitle, { color: secondaryTextColor }]}>
            Formularios que has completado
          </ThemedText>
        </View>

        {submissions.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="document-outline" size={64} color={secondaryTextColor} />
            <ThemedText style={[styles.emptyTitle, { color: textColor }]}>
              No hay entregas
            </ThemedText>
            <ThemedText style={[styles.emptyText, { color: secondaryTextColor }]}>
              Aún no has completado ningún formulario.
              Explora las secciones para encontrar formularios disponibles.
            </ThemedText>
          </View>
        ) : (
          <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={handleRefresh}
                tintColor={primaryColor}
                colors={[primaryColor]}
              />
            }
          >
            <View style={styles.submissionsContainer}>
              {submissions.map(renderSubmissionCard)}
            </View>
          </ScrollView>
        )}

        {/* File Viewing Modal */}
        <Modal
          visible={fileModalVisible}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => setFileModalVisible(false)}
        >
          <ThemedView style={[styles.modalContainer, { backgroundColor }]}>
            <View style={styles.modalHeader}>
              <ThemedText style={[styles.modalTitle, { color: textColor }]}>
                {selectedFile?.fileName || 'Archivo'}
              </ThemedText>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setFileModalVisible(false)}
              >
                <Ionicons name="close" size={24} color={textColor} />
              </TouchableOpacity>
            </View>
            
            {selectedFile && (
              <ScrollView style={styles.modalContent}>
                <View style={styles.fileDetails}>
                  <ThemedText style={[styles.fileDetailLabel, { color: secondaryTextColor }]}>Nombre:</ThemedText>
                  <ThemedText style={[styles.fileDetailValue, { color: textColor }]}>{selectedFile.fileName}</ThemedText>
                  
                  {selectedFile.fileSize && (
                    <>
                      <ThemedText style={[styles.fileDetailLabel, { color: secondaryTextColor }]}>Tamaño:</ThemedText>
                      <ThemedText style={[styles.fileDetailValue, { color: textColor }]}>
                        {Math.round(selectedFile.fileSize / 1024)} KB
                      </ThemedText>
                    </>
                  )}
                  
                  {selectedFile.mimeType && (
                    <>
                      <ThemedText style={[styles.fileDetailLabel, { color: secondaryTextColor }]}>Tipo:</ThemedText>
                      <ThemedText style={[styles.fileDetailValue, { color: textColor }]}>{selectedFile.mimeType}</ThemedText>
                    </>
                  )}
                </View>
                
                {selectedFile.base64Content && selectedFile.mimeType?.startsWith('image/') && (
                  <View style={styles.imageContainer}>
                    <Image
                      source={{ uri: `data:${selectedFile.mimeType};base64,${selectedFile.base64Content}` }}
                      style={styles.previewImage}
                      resizeMode="contain"
                    />
                  </View>
                )}
                
                <TouchableOpacity
                  style={[styles.downloadButton, { backgroundColor: primaryColor }]}
                  onPress={() => selectedFile && handleDownloadFile(selectedFile)}
                >
                  <Ionicons name="download" size={20} color="white" />
                  <ThemedText style={styles.downloadButtonText}>Descargar Archivo</ThemedText>
                </TouchableOpacity>
              </ScrollView>
            )}
          </ThemedView>
        </Modal>
      </ThemedView>
    </Wrapper>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingBottom: 16,
  },
  title: {
    fontSize: width > 768 ? 32 : 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: width > 768 ? 18 : 16,
    lineHeight: 24,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  scrollView: {
    flex: 1,
  },
  submissionsContainer: {
    padding: 20,
    paddingTop: 0,
  },
  submissionCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  cardTitleContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  cardTitle: {
    fontSize: width > 768 ? 18 : 16,
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  cardDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  cardStats: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  statText: {
    fontSize: 14,
    marginLeft: 4,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 12,
    marginLeft: 4,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeText: {
    fontSize: 12,
    marginLeft: 4,
  },
  filesContainer: {
    marginTop: 12,
    marginBottom: 8,
  },
  filesLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  fileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 8,
    marginBottom: 4,
    borderRadius: 6,
    borderWidth: 1,
  },
  fileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  fileName: {
    fontSize: 14,
    marginLeft: 6,
    flex: 1,
  },
  fileSize: {
    fontSize: 12,
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
  },
  closeButton: {
    padding: 8,
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  fileDetails: {
    marginBottom: 20,
  },
  fileDetailLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 12,
    marginBottom: 4,
  },
  fileDetailValue: {
    fontSize: 16,
  },
  imageContainer: {
    marginVertical: 20,
    alignItems: 'center',
  },
  previewImage: {
    width: width - 40,
    height: 300,
    borderRadius: 8,
  },
  downloadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 8,
    marginTop: 20,
  },
  downloadButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
})